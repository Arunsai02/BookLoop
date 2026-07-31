const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true, index: true },
    isbn: { type: String, trim: true, default: '' },
    genre: { type: String, required: true, index: true },
    description: { type: String, maxlength: 2000, default: '' },
    coverImageUrl: { type: String, default: '' },
    images: { type: [String], default: [] },
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', author: 'text' });

module.exports = mongoose.model('Book', bookSchema);
