const User = require('../models/User.model');
const Listing = require('../models/Listing.model');
const Wishlist = require('../models/Wishlist.model');
const ApiError = require('../utils/ApiError');

const getPublicProfile = async (userId) => {
  const user = await User.findById(userId).select(
    'name avatarUrl bio location favoriteGenres createdAt'
  );
  if (!user) throw new ApiError(404, 'User not found');

  const listingCount = await Listing.countDocuments({ owner: userId, status: 'active' });

  return { user, listingCount };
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
