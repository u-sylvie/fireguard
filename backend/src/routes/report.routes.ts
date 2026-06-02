import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate, adminOnly } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, adminOnly);

router.get('/customers', reportController.customerReport);
router.get('/extinguishers', reportController.extinguisherReport);
router.get('/expiring', reportController.expiringReport);
router.get('/expired', reportController.expiredReport);
router.get('/notifications', reportController.notificationReport);

export default router;
