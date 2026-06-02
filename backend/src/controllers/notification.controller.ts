import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';

export const notificationController = {
  getMyNotifications: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await notificationService.getUserNotifications(
        req.user!.userId,
        parseInt(req.query.page as string) || 1,
        parseInt(req.query.limit as string) || 10
      );
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  getUnreadCount: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const count = await notificationService.getUnreadCount(req.user!.userId);
      res.status(200).json({ success: true, data: { count } });
    } catch (error) {
      next(error);
    }
  },

  markAsRead: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await notificationService.markAsRead(req.params.id, req.user!.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  markAllAsRead: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await notificationService.markAllAsRead(req.user!.userId);
      res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  },

  getAllNotifications: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await notificationService.getAllNotifications(
        parseInt(req.query.page as string) || 1,
        parseInt(req.query.limit as string) || 10
      );
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },
};
