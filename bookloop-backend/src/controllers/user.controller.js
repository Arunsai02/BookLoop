const userService = require('../services/user.service');
const cloudinary = require('../config/cloudinary');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const getProfile = asyncHandler(async (req, res) => {
  const result = await userService.getPublicProfile(req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Profile fetched'));
});

const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, { user }, 'Profile updated'));
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'bookloop/avatars', transformation: [{ width: 300, height: 300, crop: 'fill' }] },
      (error, uploadResult) => (error ? reject(error) : resolve(uploadResult))
    );
    stream.end(req.file.buffer);
  });

  const user = await userService.updateAvatar(req.user.id, result.secure_url);
  res.status(200).json(new ApiResponse(200, { user }, 'Avatar updated'));
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await userService.getDashboardStats(req.user.id);
  res.status(200).json(new ApiResponse(200, { stats }, 'Stats fetched'));
});

module.exports = { getProfile, updateMe, updateAvatar, getDashboardStats };
