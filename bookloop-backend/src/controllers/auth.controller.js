const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const config = require('../config');
const { generateAccessToken } = require('../utils/generateTokens');

const cookieOptions = {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);

  res
    .status(201)
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        201,
        {
          user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
          accessToken,
        },
        'Account created successfully'
      )
    );
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  res
    .status(200)
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        {
          user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
          accessToken,
        },
        'Logged in successfully'
      )
    );
});

const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user.id);

  res
    .status(200)
    .clearCookie('refreshToken', cookieOptions)
    .json(new ApiResponse(200, {}, 'Logged out successfully'));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  if (!incomingToken) {
    throw new ApiError(401, 'No refresh token provided');
  }

  let decoded;
  try {
    decoded = jwt.verify(incomingToken, config.jwt.refreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== incomingToken) {
    throw new ApiError(401, 'Refresh token mismatch — please log in again');
  }

  const newAccessToken = generateAccessToken(user._id);

  res.status(200).json(new ApiResponse(200, { accessToken: newAccessToken }, 'Token refreshed'));
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json(new ApiResponse(200, { user }, 'Current user fetched'));
});

module.exports = { register, login, logout, refreshAccessToken, getMe };
