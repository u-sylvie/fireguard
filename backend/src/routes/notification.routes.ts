import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/my', notificationController.getMyNotifications);
router.get('/my/unread-count', notificationController.getUnreadCount);
router.put('/my/mark-all-read', notificationController.markAllAsRead);
router.put('/:id/read', notificationController.markAsRead);

// Admin
router.get('/', adminOnly, notificationController.getAllNotifications);

export default router;
