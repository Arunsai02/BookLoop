const savedSearchService = require('../services/savedSearch.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const listSavedSearches = asyncHandler(async (req, res) => {
  const searches = await savedSearchService.listSavedSearches(req.user.id);
  res.status(200).json(new ApiResponse(200, { searches }, 'Saved searches fetched'));
});

const createSavedSearch = asyncHandler(async (req, res) => {
  const search = await savedSearchService.createSavedSearch(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { search }, 'Search saved'));
});

const removeSavedSearch = asyncHandler(async (req, res) => {
  await savedSearchService.removeSavedSearch(req.user.id, req.params.id);
  res.status(200).json(new ApiResponse(200, {}, 'Saved search removed'));
});

module.exports = { listSavedSearches, createSavedSearch, removeSavedSearch };
