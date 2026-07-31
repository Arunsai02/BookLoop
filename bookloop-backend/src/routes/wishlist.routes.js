const express = require('express');
const controller = require('../controllers/wishlist.controller');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

router.use(authenticate);

router.get('/', controller.getWishlist);
router.post('/:listingId', controller.addToWishlist);
router.delete('/:listingId', controller.removeFromWishlist);

module.exports = router;
