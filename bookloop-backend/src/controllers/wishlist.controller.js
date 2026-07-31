const wishlistService = require('../services/wishlist.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user.id);
  res.status(200).json(new ApiResponse(200, { wishlist }, 'Wishlist fetched'));
});

const addToWishlist = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const entry = await wishlistService.addToWishlist(req.user.id, req.params.listingId, io);
  res.status(200).json(new ApiResponse(200, { entry }, 'Added to wishlist'));
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  await wishlistService.removeFromWishlist(req.user.id, req.params.listingId);
  res.status(200).json(new ApiResponse(200, {}, 'Removed from wishlist'));
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
