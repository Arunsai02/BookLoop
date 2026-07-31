const express = require('express');
const controller = require('../controllers/user.controller');
const authenticate = require('../middleware/authenticate');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/dashboard/stats', authenticate, controller.getDashboardStats);
router.get('/:id', controller.getProfile);
router.patch('/me', authenticate, controller.updateMe);
router.patch('/me/avatar', authenticate, upload.single('avatar'), controller.updateAvatar);

module.exports = router;
