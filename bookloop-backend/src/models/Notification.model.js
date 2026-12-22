const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'message',
        'wishlist_update',
        'listing_inquiry',
        'saved_search_match',
        'transaction_update',
      ],
      required: true,
    },
    message: { type: String, required: true },
    relatedListing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
    relatedTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      default: null,
    },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
