const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['sell', 'exchange', 'rent'], required: true, index: true },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      required: true,
    },
    price: {
      type: Number,
      min: 0,
      required: function () {
        return this.type === 'sell';
      },
    },
    rentalPrice: {
      perDay: { type: Number, min: 0 },
      perWeek: { type: Number, min: 0 },
    },
    exchangePreference: { type: String, maxlength: 300, default: '' },
    location: {
      city: { type: String, required: true },
      state: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['active', 'reserved', 'completed', 'removed'],
      default: 'active',
      index: true,
    },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

listingSchema.index({ status: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Listing', listingSchema);
