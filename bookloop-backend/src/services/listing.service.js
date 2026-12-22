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

  const pageValue = Number(page);
  const limitValue = Number(limit);
  const requestedPage =
    Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const pageSize =
    Number.isFinite(limitValue) && limitValue > 0
      ? Math.min(48, Math.max(1, Math.floor(limitValue)))
      : 12;
  const filter = { status: 'active', type: { $in: ['sell', 'exchange'] } };
  const bookFilter = {};

  if (search?.trim()) {
    const searchText = search.trim();
    const escapedSearch = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const [matchingBooks, partialMatches] = await Promise.all([
      Book.find({ $text: { $search: searchText } }).select('_id'),
      Book.find({
        $or: [
          { title: { $regex: escapedSearch, $options: 'i' } },
          { author: { $regex: escapedSearch, $options: 'i' } },
        ],
      }).select('_id'),
    ]);
    bookFilter._id = {
      $in: [
        ...new Set([
          ...matchingBooks.map((book) => book._id.toString()),
          ...partialMatches.map((book) => book._id.toString()),
        ]),
      ],
    };
  }

  if (genre) bookFilter.genre = genre;
  if (Object.keys(bookFilter).length > 0) {
    const matchingBooks = await Book.find(bookFilter).select('_id');
    filter.book = { $in: matchingBooks.map((book) => book._id) };
  }

  if (type === 'sell' || type === 'exchange') filter.type = type;
  if (condition) filter.condition = condition;
  if (city?.trim()) {
    const escapedCity = city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter['location.city'] = new RegExp(escapedCity, 'i');
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) {
      const minimum = Number(minPrice);
      if (!Number.isFinite(minimum) || minimum < 0) throw new ApiError(400, 'Invalid minimum price');
      filter.price.$gte = minimum;
    }
    if (maxPrice !== undefined) {
      const maximum = Number(maxPrice);
      if (!Number.isFinite(maximum) || maximum < 0) throw new ApiError(400, 'Invalid maximum price');
      filter.price.$lte = maximum;
    }
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    alphabetical: { 'book.title': 1 },
  };

  const total = await Listing.countDocuments(filter);
  const totalPages = Math.ceil(total / pageSize);
  const currentPage = Math.min(requestedPage, Math.max(totalPages, 1));
  const listings = await Listing.find(filter)
    .populate('book')
    .populate('owner', 'name avatarUrl')
    .sort(sortMap[sort] || sortMap.newest)
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize);

  return {
    listings,
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages,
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
    type: { $in: ['sell', 'exchange'] },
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
