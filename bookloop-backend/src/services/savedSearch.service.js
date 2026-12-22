const SavedSearch = require('../models/SavedSearch.model');
const Listing = require('../models/Listing.model');
const Book = require('../models/Book.model');
const Wishlist = require('../models/Wishlist.model');
const notificationService = require('./notification.service');
const ApiError = require('../utils/ApiError');

const listSavedSearches = (userId) => SavedSearch.find({ user: userId }).sort({ createdAt: -1 });

const createSavedSearch = async (userId, { name, criteria }) => {
  const existing = await SavedSearch.findOne({ user: userId, name, criteria });
  if (existing) throw new ApiError(409, 'This saved search already exists');
  return SavedSearch.create({ user: userId, name, criteria });
};

const removeSavedSearch = async (userId, searchId) => {
  const result = await SavedSearch.findOneAndDelete({ _id: searchId, user: userId });
  if (!result) throw new ApiError(404, 'Saved search not found');
};

const matchesCriteria = (criteria, listing, book) => {
  if (criteria.search) {
    const query = criteria.search.toLocaleLowerCase();
    if (
      !book.title.toLocaleLowerCase().includes(query) &&
      !book.author.toLocaleLowerCase().includes(query)
    ) return false;
  }
  if (criteria.genre && criteria.genre.toLocaleLowerCase() !== book.genre.toLocaleLowerCase()) return false;
  if (
    criteria.type &&
    (!['sell', 'exchange'].includes(criteria.type) || criteria.type !== listing.type)
  ) return false;
  if (criteria.condition && criteria.condition !== listing.condition) return false;
  if (criteria.city && !listing.location.city.toLocaleLowerCase().includes(criteria.city.toLocaleLowerCase())) {
    return false;
  }

  const price = listing.type === 'rent' ? listing.rentalPrice?.perDay : listing.price;
  if (criteria.minPrice !== undefined && (price === undefined || price < criteria.minPrice)) return false;
  if (criteria.maxPrice !== undefined && (price === undefined || price > criteria.maxPrice)) return false;
  return true;
};

const notifyMatchingSearches = async (listingInput, io = null) => {
  const listing = await Listing.findById(listingInput._id || listingInput)
    .select('owner book type condition price rentalPrice location status');
  if (!listing || listing.status !== 'active' || !['sell', 'exchange'].includes(listing.type)) return;
  const book = await Book.findById(listing.book).select('title author genre');
  if (!book) throw new ApiError(404, 'Book for listing not found');

  const searches = await SavedSearch.find({ user: { $ne: listing.owner } });
  const matching = searches.filter((search) => matchesCriteria(search.criteria, listing, book));

  await Promise.all(
    matching.map((search) =>
      notificationService.createNotification(
        {
          recipient: search.user,
          type: 'saved_search_match',
          message: `A new listing matches “${search.name}”`,
          relatedListing: listing._id,
        },
        io
      )
    )
  );
};

const notifyWishlistersOfAvailability = async (listingId, io = null) => {
  const listing = await Listing.findById(listingId).select('owner book');
  if (!listing) return;
  const book = await Book.findById(listing.book).select('title');
  if (!book) throw new ApiError(404, 'Book for listing not found');

  const entries = await Wishlist.find({ listing: listingId, user: { $ne: listing.owner } }).select('user');
  await Promise.all(
    entries.map((entry) =>
      notificationService.createNotification(
        {
          recipient: entry.user,
          type: 'wishlist_update',
          message: `${book.title} is available again`,
          relatedListing: listing._id,
        },
        io
      )
    )
  );
};

module.exports = {
  listSavedSearches,
  createSavedSearch,
  removeSavedSearch,
  notifyMatchingSearches,
  notifyWishlistersOfAvailability,
};
