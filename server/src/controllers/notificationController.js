import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export async function getNotifications(req, res, next) {
  try {
    const [items, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ userId: req.user._id, isRead: false }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        notifications: items,
        unreadCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return next(new ApiError(404, 'Notification not found.'));
    }
    if (String(notification.userId) !== String(req.user._id)) {
      return next(new ApiError(403, 'Forbidden: cannot modify another user notification.'));
    }

    notification.isRead = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (err) {
    return next(err);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (err) {
    return next(err);
  }
}
