const express = require('express');
const controller = require('../controllers/listing.controller');
const authenticate = require('../middleware/authenticate');
const authorizeOwner = require('../middleware/authorize');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const Listing = require('../models/Listing.model');
const { createListingSchema, updateListingSchema } = require('../validators/listing.validator');

const router = express.Router();

router.get('/', controller.getListings);
router.get('/user/:userId', controller.getListingsByUser);
router.get('/:id', controller.getListingById);
router.get('/:id/related', controller.getRelatedListings);

router.post('/cover', authenticate, upload.single('image'), controller.uploadCover);
router.post('/', authenticate, validate(createListingSchema), controller.createListing);

router.patch(
  '/:id',
  authenticate,
  authorizeOwner(Listing),
  validate(updateListingSchema),
  controller.updateListing
);

router.patch('/:id/status', authenticate, authorizeOwner(Listing), controller.updateListingStatus);

router.delete('/:id', authenticate, authorizeOwner(Listing), controller.deleteListing);

module.exports = router;
