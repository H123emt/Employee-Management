import Notification from '../models/Notification.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [{ recipient: req.user._id }, { isAnnouncement: true }],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const formatted = notifications.map((n) => ({
      ...n,
      isRead: n.isAnnouncement
        ? (n.readBy || []).some((id) => String(id) === String(req.user._id))
        : n.isRead,
    }));

    const unreadCount = formatted.filter((n) => !n.isRead).length;
    return sendSuccess(res, 200, 'Notifications fetched', { notifications: formatted, unreadCount });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const n = await Notification.findById(req.params.id);
    if (!n) throw new AppError('Notification not found', 404);

    if (n.isAnnouncement) {
      if (!n.readBy.some((id) => String(id) === String(req.user._id))) {
        n.readBy.push(req.user._id);
        await n.save();
      }
    } else if (String(n.recipient) === String(req.user._id)) {
      n.isRead = true;
      await n.save();
    } else {
      throw new AppError('Access denied', 403);
    }

    return sendSuccess(res, 200, 'Notification marked as read');
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    await Promise.all([
      Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true }),
      Notification.updateMany(
        { isAnnouncement: true, readBy: { $ne: req.user._id } },
        { $addToSet: { readBy: req.user._id } }
      ),
    ]);
    return sendSuccess(res, 200, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Notification.create({
      title: req.body.title,
      message: req.body.message,
      category: 'Announcement',
      isAnnouncement: true,
      createdBy: req.user._id,
    });
    return sendSuccess(res, 201, 'Announcement published', announcement);
  } catch (err) {
    next(err);
  }
};
