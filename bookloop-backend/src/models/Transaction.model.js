const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'completed', 'declined'],
      default: 'requested',
      index: true,
    },
    fulfillment: {
      method: { type: String, enum: ['pickup', 'delivery', 'book_exchange'], required: true },
      locationDetails: { type: String, maxlength: 400, default: '' },
    },
    completionConfirmations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

transactionSchema.index({ listing: 1, requester: 1, status: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
