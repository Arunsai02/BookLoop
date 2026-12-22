const chatService = require('../services/chat.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getConversations = asyncHandler(async (req, res) => {
  const conversations = await chatService.getUserConversations(req.user.id);
  res.status(200).json(new ApiResponse(200, { conversations }, 'Conversations fetched'));
});

const startConversation = asyncHandler(async (req, res) => {
  const { userId, listingId } = req.body;
  const conversation = await chatService.getOrCreateConversation(req.user.id, userId, listingId);
  res.status(200).json(new ApiResponse(200, { conversation }, 'Conversation ready'));
});

const getMessages = asyncHandler(async (req, res) => {
  const messages = await chatService.getMessages(req.params.id, req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, { messages }, 'Messages fetched'));
});

const sendMessage = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const message = await chatService.sendMessage(req.params.id, req.user.id, req.body.text, io);
  io.to(`conversation:${req.params.id}`).emit('new_message', message);

  res.status(201).json(new ApiResponse(201, { message }, 'Message sent'));
});

const markAsRead = asyncHandler(async (req, res) => {
  await chatService.markAsRead(req.params.id, req.user.id);
  res.status(200).json(new ApiResponse(200, {}, 'Marked as read'));
});

module.exports = { getConversations, startConversation, getMessages, sendMessage, markAsRead };
