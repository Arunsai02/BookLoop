const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 500, trim: true, default: '' },
  },
  { timestamps: true }
);

reviewSchema.index({ transaction: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
