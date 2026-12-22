const Conversation = require('../models/Conversation.model');
const Message = require('../models/Message.model');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

const getOrCreateConversation = async (userId, otherUserId, listingId = null) => {
  if (userId === otherUserId) {
    throw new ApiError(400, "You can't start a conversation with yourself");
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [userId, otherUserId], $size: 2 },
    ...(listingId ? { listing: listingId } : {}),
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [userId, otherUserId],
      listing: listingId,
    });
  }

  return Conversation.findById(conversation._id)
    .populate('participants', 'name avatarUrl')
    .populate({ path: 'listing', populate: { path: 'book', select: 'title coverImageUrl' } });
};

const getUserConversations = async (userId) => {
  return Conversation.find({ participants: userId })
    .populate('participants', 'name avatarUrl')
    .populate({ path: 'listing', populate: { path: 'book', select: 'title coverImageUrl' } })
    .sort({ 'lastMessage.sentAt': -1, updatedAt: -1 });
};

const getMessages = async (conversationId, userId, { page = 1, limit = 30 } = {}) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new ApiError(404, 'Conversation not found');
  if (!conversation.participants.some((p) => p.toString() === userId)) {
    throw new ApiError(403, 'You are not part of this conversation');
  }

  const messages = await Message.find({ conversation: conversationId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate('sender', 'name avatarUrl');

  return messages.reverse();
};

const sendMessage = async (conversationId, senderId, text, io = null) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new ApiError(404, 'Conversation not found');
  if (!conversation.participants.some((p) => p.toString() === senderId)) {
    throw new ApiError(403, 'You are not part of this conversation');
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    text,
    readBy: [senderId],
  });

  conversation.lastMessage = { text, sender: senderId, sentAt: new Date() };
  await conversation.save();

  const recipient = conversation.participants.find((participant) => participant.toString() !== senderId);
  await notificationService.createNotification(
    {
      recipient,
      type: 'message',
      message: 'You have a new message',
      relatedListing: conversation.listing,
    },
    io
  );

  return Message.findById(message._id).populate('sender', 'name avatarUrl');
};

const markAsRead = async (conversationId, userId) => {
  await Message.updateMany(
    { conversation: conversationId, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );
};

module.exports = {
  getOrCreateConversation,
  getUserConversations,
  getMessages,
  sendMessage,
  markAsRead,
};
