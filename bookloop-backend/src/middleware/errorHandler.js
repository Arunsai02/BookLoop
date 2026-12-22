const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const config = require('../config');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    error = new ApiError(400, 'Validation failed', messages);
  } else if (error.name === 'CastError') {
    error = new ApiError(400, `Invalid ${error.path}: ${error.value}`);
  } else if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    error = new ApiError(409, `${field} already exists`);
  } else if (error.name === 'MulterError') {
    error = new ApiError(
      error.code === 'LIMIT_FILE_SIZE' ? 413 : 400,
      error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : 'Invalid image upload'
    );
  } else if (!(error instanceof ApiError)) {
    error = new ApiError(500, error.message || 'Internal server error');
  }

  if (config.env !== 'test' && error.statusCode >= 500) {
    logger.error('Request failed', req.method, req.path, error.statusCode, error.name);
  }

  if (config.env === 'development') {
    logger.error(error.stack);
  }

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors || [],
    ...(config.env === 'development' && { stack: error.stack }),
  });
};

module.exports = errorHandler;
