const notificationService = require('../services/notification.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.getNotifications(req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, result, 'Notifications fetched'));
});

const markAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAsRead(req.user.id, req.params.id);
  res.status(200).json(new ApiResponse(200, {}, 'Marked as read'));
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  res.status(200).json(new ApiResponse(200, {}, 'All marked as read'));
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(req.user.id, req.params.id);
  res.status(200).json(new ApiResponse(200, {}, 'Notification deleted'));
});

module.exports = { getNotifications, markAsRead, markAllAsRead, deleteNotification };
