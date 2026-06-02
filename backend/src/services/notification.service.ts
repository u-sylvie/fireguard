import { notificationRepository } from '../repositories/notification.repository';
import { AppError } from '../middlewares/errorHandler';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { sendNewNotificationEmail } from '../utils/emailService';
import { userRepository } from '../repositories/user.repository';

export const notificationService = {
  create: async (userId: string, title: string, message: string, sendEmail = false) => {
    const notification = await notificationRepository.create({ userId, title, message });

    if (sendEmail) {
      const user = await userRepository.findById(userId);
      if (user) {
        const name = user.customer?.fullName || 'User';
        await sendNewNotificationEmail(user.email, name, title, message);
      }
    }

    return notification;
  },

  getUserNotifications: async (userId: string, page = 1, limit = 10) => {
    const { skip, take } = getPaginationParams(page, limit);
    const [notifications, total] = await Promise.all([
      notificationRepository.findByUserId(userId, { skip, take }),
      notificationRepository.countByUserId(userId),
    ]);
    return createPaginatedResponse(notifications, total, page, limit);
  },

  getUnreadCount: (userId: string) => notificationRepository.countUnreadByUserId(userId),

  markAsRead: async (id: string, userId: string) => {
    const notification = await notificationRepository.findById(id);
    if (!notification) throw new AppError('Notification not found', 404);
    if (notification.userId !== userId) throw new AppError('Unauthorized', 403);
    return notificationRepository.markAsRead(id);
  },

  markAllAsRead: (userId: string) => notificationRepository.markAllAsRead(userId),

  getAllNotifications: async (page = 1, limit = 10) => {
    const { skip, take } = getPaginationParams(page, limit);
    const [notifications, total] = await Promise.all([
      notificationRepository.findAll({ skip, take }),
      notificationRepository.countAll(),
    ]);
    return createPaginatedResponse(notifications, total, page, limit);
  },

  getTotalNotificationsSent: () => notificationRepository.countAll(),
};
