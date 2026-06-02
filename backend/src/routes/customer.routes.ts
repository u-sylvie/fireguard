import { Router } from 'express';
import { customerController } from '../controllers/customer.controller';
import { authenticate, adminOnly, customerOnly } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createCustomerValidator,
  updateCustomerValidator,
} from '../validators/customer.validators';

const router = Router();

router.use(authenticate);

// Admin routes
router.post('/', adminOnly, createCustomerValidator, validate, customerController.create);
router.get('/', adminOnly, customerController.getAll);
router.get('/:id', adminOnly, customerController.getById);
router.put('/:id', adminOnly, updateCustomerValidator, validate, customerController.update);
router.delete('/:id', adminOnly, customerController.delete);

// Customer routes
router.get('/me/profile', customerOnly, customerController.getMyProfile);

export default router;
