const Transaction = require('../models/Transaction.model');
const Listing = require('../models/Listing.model');
const Review = require('../models/Review.model');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

const populatedTransaction = (id) =>
  Transaction.findById(id)
    .populate({ path: 'listing', populate: [{ path: 'book' }, { path: 'owner', select: 'name avatarUrl' }] })
    .populate('requester', 'name avatarUrl')
    .populate('seller', 'name avatarUrl');

const getMyTransactions = async (userId) => {
  const transactions = await Transaction.find({ $or: [{ requester: userId }, { seller: userId }] })
    .populate({ path: 'listing', populate: [{ path: 'book' }, { path: 'owner', select: 'name avatarUrl' }] })
    .populate('requester', 'name avatarUrl')
    .populate('seller', 'name avatarUrl')
    .sort({ updatedAt: -1 });
  if (!transactions.length) return [];

  const reviews = await Review.find({
    transaction: { $in: transactions.map((transaction) => transaction._id) },
    reviewer: userId,
  }).select('transaction rating comment');
  const reviewsByTransaction = new Map(reviews.map((review) => [review.transaction.toString(), review]));

  return transactions.map((transaction) => ({
    ...transaction.toObject(),
    myReview: reviewsByTransaction.get(transaction._id.toString()) || null,
  }));
};

const notifyParticipants = async (transaction, message, io) => {
  await Promise.all(
    [transaction.requester, transaction.seller].map((recipient) =>
      notificationService.createNotification(
        {
          recipient,
          type: 'transaction_update',
          message,
          relatedListing: transaction.listing,
          relatedTransaction: transaction._id,
        },
        io
      )
    )
  );
};

const requestTransaction = async (userId, { listingId, fulfillment }, io) => {
  const listing = await Listing.findById(listingId).populate('book', 'title');
  if (!listing || listing.status !== 'active') {
    throw new ApiError(409, 'This listing is no longer available');
  }
  if (listing.owner.toString() === userId) {
    throw new ApiError(400, 'You cannot request your own listing');
  }

  const existing = await Transaction.findOne({
    listing: listingId,
    requester: userId,
    status: { $in: ['requested', 'accepted'] },
  });
  if (existing) throw new ApiError(409, 'You already have an active request for this listing');

  const transaction = await Transaction.create({
    listing: listingId,
    requester: userId,
    seller: listing.owner,
    fulfillment,
  });

  await notificationService.createNotification(
    {
      recipient: listing.owner,
      type: 'transaction_update',
      message: `Someone requested “${listing.book.title}”`,
      relatedListing: listing._id,
      relatedTransaction: transaction._id,
    },
    io
  );

  return populatedTransaction(transaction._id);
};

const acceptTransaction = async (userId, transactionId, io) => {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  if (transaction.seller.toString() !== userId) {
    throw new ApiError(403, 'Only the seller can accept this request');
  }
  if (transaction.status !== 'requested') throw new ApiError(409, 'This request is no longer pending');

  const listing = await Listing.findOneAndUpdate(
    { _id: transaction.listing, status: 'active' },
    { $set: { status: 'reserved' } },
    { new: true }
  );
  if (!listing) throw new ApiError(409, 'This listing is no longer available');

  const accepted = await Transaction.findOneAndUpdate(
    { _id: transactionId, status: 'requested' },
    { $set: { status: 'accepted' } },
    { new: true }
  );
  if (!accepted) {
    await Listing.updateOne({ _id: listing._id, status: 'reserved' }, { $set: { status: 'active' } });
    throw new ApiError(409, 'This request is no longer pending');
  }

  await notificationService.createNotification(
    {
      recipient: accepted.requester,
      type: 'transaction_update',
      message: 'Your request was accepted',
      relatedListing: accepted.listing,
      relatedTransaction: accepted._id,
    },
    io
  );

  const otherRequests = await Transaction.find({
    listing: accepted.listing,
    status: 'requested',
    _id: { $ne: accepted._id },
  }).select('_id requester listing');
  if (otherRequests.length) {
    await Transaction.updateMany(
      { _id: { $in: otherRequests.map((request) => request._id) }, status: 'requested' },
      { $set: { status: 'declined' } }
    );
    await Promise.all(
      otherRequests.map((request) =>
        notificationService.createNotification(
          {
            recipient: request.requester,
            type: 'transaction_update',
            message: 'Another request for this book was accepted; your request is closed.',
            relatedListing: request.listing,
            relatedTransaction: request._id,
          },
          io
        )
      )
    );
  }
  return populatedTransaction(accepted._id);
};

const updateFulfillment = async (userId, transactionId, fulfillment, io) => {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  if (![transaction.requester, transaction.seller].some((participant) => participant.toString() === userId)) {
    throw new ApiError(403, 'You are not part of this transaction');
  }
  if (transaction.status !== 'requested' && transaction.status !== 'accepted') {
    throw new ApiError(409, 'Fulfillment details cannot be changed for this transaction');
  }

  transaction.fulfillment = fulfillment;
  await transaction.save();
  const otherParticipant =
    transaction.requester.toString() === userId ? transaction.seller : transaction.requester;
  await notificationService.createNotification(
    {
      recipient: otherParticipant,
      type: 'transaction_update',
      message: 'Fulfillment details were updated',
      relatedListing: transaction.listing,
      relatedTransaction: transaction._id,
    },
    io
  );
  return populatedTransaction(transaction._id);
};

const confirmCompletion = async (userId, transactionId, io) => {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  if (![transaction.requester, transaction.seller].some((participant) => participant.toString() === userId)) {
    throw new ApiError(403, 'You are not part of this transaction');
  }
  if (transaction.status === 'completed') return populatedTransaction(transaction._id);
  if (transaction.status !== 'accepted') {
    throw new ApiError(409, 'Only accepted transactions can be marked complete');
  }
  if (transaction.completionConfirmations.some((participant) => participant.toString() === userId)) {
    return populatedTransaction(transaction._id);
  }

  let updated = await Transaction.findOneAndUpdate(
    { _id: transactionId, status: 'accepted' },
    { $addToSet: { completionConfirmations: userId } },
    { new: true }
  );
  if (!updated) return populatedTransaction(transactionId);

  if (updated.completionConfirmations.length === 2) {
    updated =
      (await Transaction.findOneAndUpdate(
        { _id: transactionId, status: 'accepted', completionConfirmations: { $size: 2 } },
        { $set: { status: 'completed' } },
        { new: true }
      )) || updated;
  }

  if (updated.status === 'completed') {
    await Listing.updateOne(
      { _id: updated.listing, status: 'reserved' },
      { $set: { status: 'completed' } }
    );
    await notifyParticipants(updated, 'The transaction is complete. You can now leave a review.', io);
  } else {
    const otherParticipant =
      updated.requester.toString() === userId ? updated.seller : updated.requester;
    await notificationService.createNotification(
      {
        recipient: otherParticipant,
        type: 'transaction_update',
        message: 'The other participant confirmed completion. Please confirm to finish the transaction.',
        relatedListing: updated.listing,
        relatedTransaction: updated._id,
      },
      io
    );
  }

  return populatedTransaction(updated._id);
};

const createReview = async (userId, transactionId, { rating, comment }, io) => {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  if (transaction.status !== 'completed' || transaction.completionConfirmations.length !== 2) {
    throw new ApiError(409, 'Reviews are available after both participants confirm completion');
  }

  const reviewer = transaction.requester.toString() === userId ? transaction.requester :
    transaction.seller.toString() === userId ? transaction.seller : null;
  if (!reviewer) throw new ApiError(403, 'You are not part of this transaction');
  const recipient = reviewer.equals(transaction.requester) ? transaction.seller : transaction.requester;

  let review;
  try {
    review = await Review.create({ transaction: transactionId, reviewer, recipient, rating, comment });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'You already reviewed this transaction');
    throw error;
  }

  await notificationService.createNotification(
    {
      recipient,
      type: 'transaction_update',
      message: 'You received a review',
      relatedListing: transaction.listing,
      relatedTransaction: transaction._id,
    },
    io
  );
  return review.populate('reviewer', 'name avatarUrl');
};

module.exports = {
  getMyTransactions,
  requestTransaction,
  acceptTransaction,
  updateFulfillment,
  confirmCompletion,
  createReview,
};
