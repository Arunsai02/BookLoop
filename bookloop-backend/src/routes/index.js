const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const listingRoutes = require('./listing.routes');
const wishlistRoutes = require('./wishlist.routes');
const messageRoutes = require('./message.routes');
const notificationRoutes = require('./notification.routes');
const transactionRoutes = require('./transaction.routes');
const savedSearchRoutes = require('./savedSearch.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/listings', listingRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/transactions', transactionRoutes);
router.use('/saved-searches', savedSearchRoutes);

module.exports = router;
