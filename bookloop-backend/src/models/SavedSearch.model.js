const mongoose = require('mongoose');

const savedSearchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    criteria: {
      search: { type: String, trim: true, default: '' },
      genre: { type: String, trim: true, default: '' },
      type: { type: String, enum: ['sell', 'exchange', ''], default: '' },
      condition: { type: String, enum: ['new', 'like-new', 'good', 'fair', 'poor', ''], default: '' },
      minPrice: { type: Number, min: 0 },
      maxPrice: { type: Number, min: 0 },
      city: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

savedSearchSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('SavedSearch', savedSearchSchema);
