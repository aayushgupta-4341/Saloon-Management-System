const Notification = require("../models/Notification");
const { ok, fail } = require("../utils/response");

exports.getNotifications = async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  ok(res, { unreadCount, items });
};

exports.markRead = async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true }, { new: true });
  if (!item) return fail(res, 404, "Notification not found");
  ok(res, item);
};

exports.markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  ok(res, null, "All notifications marked as read");
};
