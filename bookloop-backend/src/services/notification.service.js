const Notification = require('../models/Notification.model');

const createNotification = async (
  { recipient, type, message, relatedListing = null, relatedTransaction = null },
  io = null
) => {
  const notification = await Notification.create({
    recipient,
    type,
    message,
    relatedListing,
    relatedTransaction,
  });

  if (io) {
    io.to(`user:${recipient}`).emit('new_notification', notification);
  }

  return notification;
};

const getNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const notifications = await Notification.find({ recipient: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate({
      path: 'relatedListing',
      populate: { path: 'book', select: 'title coverImageUrl' },
    })
    .populate('relatedTransaction', 'status');

  const unreadCount = await Notification.countDocuments({ recipient: userId, isRead: false });

  return { notifications, unreadCount };
};

const markAsRead = async (userId, notificationId) => {
  await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true }
  );
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
};

const deleteNotification = async (userId, notificationId) => {
  await Notification.findOneAndDelete({ _id: notificationId, recipient: userId });
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
