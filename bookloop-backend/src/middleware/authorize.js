const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Generic ownership middleware.
 * @param {Model} Model - Mongoose model to check
 * @param {String} ownerField - field on the doc that holds the owner's user id
 */
const authorizeOwner = (Model, ownerField = 'owner') =>
  asyncHandler(async (req, res, next) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) {
      throw new ApiError(404, 'Resource not found');
    }
    if (doc[ownerField].toString() !== req.user.id) {
      throw new ApiError(403, 'You are not authorized to modify this resource');
    }
    req.resource = doc;
    next();
  });

module.exports = authorizeOwner;
