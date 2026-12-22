const Wishlist = require('../models/Wishlist.model');
const Listing = require('../models/Listing.model');
const notificationService = require('./notification.service');
const ApiError = require('../utils/ApiError');

const getWishlist = async (userId) => {
  const entries = await Wishlist.find({ user: userId })
    .populate({
      path: 'listing',
      match: { status: { $ne: 'removed' }, type: { $in: ['sell', 'exchange'] } },
      populate: [{ path: 'book' }, { path: 'owner', select: 'name avatarUrl' }],
    })
    .sort({ createdAt: -1 });
  return entries.filter((entry) => entry.listing);
};

const addToWishlist = async (userId, listingId, io = null) => {
  const listing = await Listing.findById(listingId);
  if (!listing || listing.status === 'removed') {
    throw new ApiError(404, 'Listing not found');
  }

  const existing = await Wishlist.findOne({ user: userId, listing: listingId });
  if (existing) return existing;

  const entry = await Wishlist.create({ user: userId, listing: listingId });

  if (listing.owner.toString() !== userId) {
    await notificationService.createNotification(
      {
        recipient: listing.owner,
        type: 'wishlist_update',
        message: 'Someone added your listing to their wishlist',
        relatedListing: listing._id,
      },
      io
    );
  }

  return entry;
};

const removeFromWishlist = async (userId, listingId) => {
  await Wishlist.findOneAndDelete({ user: userId, listing: listingId });
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
