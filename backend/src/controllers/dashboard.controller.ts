import { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/customer.service';
import { extinguisherService } from '../services/extinguisher.service';
import { notificationService } from '../services/notification.service';
import { customerRepository } from '../repositories/customer.repository';
import { extinguisherRepository } from '../repositories/extinguisher.repository';
import { ExtinguisherStatus } from '@prisma/client';
import { AppError } from '../middlewares/errorHandler';

export const dashboardController = {
  getAdminStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const [totalCustomers, extinguisherStats, totalNotifications] = await Promise.all([
        customerService.getTotalCustomers(),
        extinguisherService.getStats(),
        notificationService.getTotalNotificationsSent(),
      ]);

      res.status(200).json({
        success: true,
        data: {
          totalCustomers,
          totalExtinguishers: extinguisherStats.total,
          activeExtinguishers: extinguisherStats.active,
          expiringSoon: extinguisherStats.expiringSoon,
          expired: extinguisherStats.expired,
          totalNotificationsSent: totalNotifications,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  getCustomerStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await customerRepository.findByUserId(req.user!.userId);
      if (!customer) throw new AppError('Customer not found', 404);

      const [total, active, expiringSoon, expired] = await Promise.all([
        extinguisherRepository.count({ customerId: customer.id }),
        extinguisherRepository.count({ customerId: customer.id, status: ExtinguisherStatus.ACTIVE }),
        extinguisherRepository.count({ customerId: customer.id, status: ExtinguisherStatus.EXPIRING_SOON }),
        extinguisherRepository.count({ customerId: customer.id, status: ExtinguisherStatus.EXPIRED }),
      ]);

      const recentNotifications = await notificationService.getUserNotifications(req.user!.userId, 1, 5);
      const unreadCount = await notificationService.getUnreadCount(req.user!.userId);

      res.status(200).json({
        success: true,
        data: {
          totalExtinguishers: total,
          activeExtinguishers: active,
          expiringSoon,
          expired,
          recentNotifications: recentNotifications.data,
          unreadNotifications: unreadCount,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};
