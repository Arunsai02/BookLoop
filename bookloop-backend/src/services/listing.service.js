const mongoose = require('mongoose');
const Book = require('../models/Book.model');
const Listing = require('../models/Listing.model');
const ApiError = require('../utils/ApiError');

const createListing = async (userId, { book: bookData, listing: listingData }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [book] = await Book.create([bookData], { session });

    const [listing] = await Listing.create(
      [{ ...listingData, book: book._id, owner: userId }],
      { session }
    );

    await session.commitTransaction();

    return Listing.findById(listing._id)
      .populate('book')
      .populate('owner', 'name avatarUrl location');
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const getListings = async (query) => {
  const {
    search,
    genre,
    type,
    condition,
    minPrice,
    maxPrice,
    city,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const filter = { status: 'active' };

  if (search) {
    const matchingBooks = await Book.find({ $text: { $search: search } }).select('_id');
    filter.book = { $in: matchingBooks.map((b) => b._id) };
  }

  if (type) filter.type = type;
  if (condition) filter.condition = condition;
  if (city) filter['location.city'] = new RegExp(city, 'i');
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    alphabetical: { 'book.title': 1 },
  };

  let listings = await Listing.find(filter)
    .populate({ path: 'book', match: genre ? { genre } : {} })
    .populate('owner', 'name avatarUrl')
    .sort(sortMap[sort] || sortMap.newest)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  if (genre) {
    listings = listings.filter((l) => l.book !== null);
  }

  const total = await Listing.countDocuments(filter);

  return {
    listings,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getListingById = async (id) => {
  const listing = await Listing.findById(id)
    .populate('book')
    .populate('owner', 'name avatarUrl location createdAt');

  if (!listing || listing.status === 'removed') {
    throw new ApiError(404, 'Listing not found');
  }

  listing.viewCount += 1;
  await listing.save();

  return listing;
};

const updateListing = async (listing, { book: bookUpdates, listing: listingUpdates }) => {
  if (bookUpdates && Object.keys(bookUpdates).length) {
    await Book.findByIdAndUpdate(listing.book, bookUpdates);
  }
  if (listingUpdates && Object.keys(listingUpdates).length) {
    Object.assign(listing, listingUpdates);
    await listing.save();
  }
  return Listing.findById(listing._id).populate('book').populate('owner', 'name avatarUrl');
};

const removeListing = async (listing) => {
  listing.status = 'removed';
  await listing.save();
};

const getRelatedListings = async (listingId) => {
  const listing = await Listing.findById(listingId).populate('book');
  if (!listing) throw new ApiError(404, 'Listing not found');

  const relatedBooks = await Book.find({
    genre: listing.book.genre,
    _id: { $ne: listing.book._id },
  }).select('_id');

  return Listing.find({
    book: { $in: relatedBooks.map((b) => b._id) },
    status: 'active',
  })
    .populate('book')
    .populate('owner', 'name avatarUrl')
    .limit(6);
};

module.exports = {
  createListing,
  getListings,
  getListingById,
  updateListing,
  removeListing,
  getRelatedListings,
};
