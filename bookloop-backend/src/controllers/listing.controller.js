const listingService = require('../services/listing.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const Listing = require('../models/Listing.model');

const createListing = asyncHandler(async (req, res) => {
  const listing = await listingService.createListing(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, { listing }, 'Listing created successfully'));
});

const getListings = asyncHandler(async (req, res) => {
  const result = await listingService.getListings(req.query);
  res.status(200).json(new ApiResponse(200, result, 'Listings fetched'));
});

const getListingById = asyncHandler(async (req, res) => {
  const listing = await listingService.getListingById(req.params.id);
  res.status(200).json(new ApiResponse(200, { listing }, 'Listing fetched'));
});

const updateListing = asyncHandler(async (req, res) => {
  const listing = await listingService.updateListing(req.resource, req.body);
  res.status(200).json(new ApiResponse(200, { listing }, 'Listing updated'));
});

const deleteListing = asyncHandler(async (req, res) => {
  await listingService.removeListing(req.resource);
  res.status(200).json(new ApiResponse(200, {}, 'Listing removed'));
});

const getListingsByUser = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ owner: req.params.userId, status: 'active' })
    .populate('book')
    .sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { listings }, 'User listings fetched'));
});

const getRelatedListings = asyncHandler(async (req, res) => {
  const listings = await listingService.getRelatedListings(req.params.id);
  res.status(200).json(new ApiResponse(200, { listings }, 'Related listings fetched'));
});

const updateListingStatus = asyncHandler(async (req, res) => {
  req.resource.status = req.body.status;
  await req.resource.save();
  res.status(200).json(new ApiResponse(200, { listing: req.resource }, 'Status updated'));
});

module.exports = {
  createListing,
  getListings,
  getListingById,
  updateListing,
  deleteListing,
  getListingsByUser,
  getRelatedListings,
  updateListingStatus,
};
