const express = require('express');
const controller = require('../controllers/message.controller');
const authenticate = require('../middleware/authenticate');

const router = express.Router();
router.use(authenticate);

router.get('/conversations', controller.getConversations);
router.post('/conversations', controller.startConversation);
router.get('/conversations/:id', controller.getMessages);
router.post('/conversations/:id', controller.sendMessage);
router.patch('/conversations/:id/read', controller.markAsRead);

module.exports = router;
