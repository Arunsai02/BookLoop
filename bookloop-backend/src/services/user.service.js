const mongoose = require('mongoose');
const User = require('../models/User.model');
const Listing = require('../models/Listing.model');
const Wishlist = require('../models/Wishlist.model');
const Transaction = require('../models/Transaction.model');
const Review = require('../models/Review.model');
const ApiError = require('../utils/ApiError');

const getPublicProfile = async (userId) => {
  const user = await User.findById(userId).select(
    'name avatarUrl bio location favoriteGenres createdAt'
  );
  if (!user) throw new ApiError(404, 'User not found');

  const [listingCount, completedTransactions, ratingSummary, reviews] = await Promise.all([
    Listing.countDocuments({
      owner: userId,
      status: 'active',
      type: { $in: ['sell', 'exchange'] },
    }),
    Transaction.countDocuments({
      status: 'completed',
      $or: [{ seller: userId }, { requester: userId }],
    }),
    Review.aggregate([
      { $match: { recipient: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
    Review.find({ recipient: userId })
      .populate('reviewer', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  return {
    user,
    listingCount,
    completedTransactions,
    ratingAverage: ratingSummary[0] ? Number(ratingSummary[0].average.toFixed(1)) : null,
    reviewCount: ratingSummary[0]?.count ?? 0,
    reviews,
  };
};

const updateProfile = async (userId, updates) => {
  const allowedFields = ['name', 'bio', 'location', 'favoriteGenres'];
  const sanitized = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) sanitized[field] = updates[field];
  }

  const user = await User.findByIdAndUpdate(userId, sanitized, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

const updateAvatar = async (userId, avatarUrl) => {
  const user = await User.findByIdAndUpdate(userId, { avatarUrl }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

const getDashboardStats = async (userId) => {
  const [activeListings, wishlistCount] = await Promise.all([
    Listing.countDocuments({ owner: userId, status: 'active' }),
    Wishlist.countDocuments({ user: userId }),
  ]);

  return { activeListings, wishlistCount };
};

module.exports = { getPublicProfile, updateProfile, updateAvatar, getDashboardStats };
