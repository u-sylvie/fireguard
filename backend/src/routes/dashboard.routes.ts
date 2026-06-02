import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate, adminOnly, customerOnly } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/admin', adminOnly, dashboardController.getAdminStats);
router.get('/customer', customerOnly, dashboardController.getCustomerStats);

export default router;
