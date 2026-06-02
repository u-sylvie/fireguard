import { Router } from 'express';
import { extinguisherController } from '../controllers/extinguisher.controller';
import { authenticate, adminOnly, customerOnly } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createExtinguisherValidator,
  updateExtinguisherValidator,
} from '../validators/extinguisher.validators';

const router = Router();

router.use(authenticate);

// Admin routes
router.post('/', adminOnly, createExtinguisherValidator, validate, extinguisherController.create);
router.get('/', adminOnly, extinguisherController.getAll);
router.get('/stats', adminOnly, extinguisherController.getStats);
router.get('/:id', authenticate, extinguisherController.getById);
router.put('/:id', adminOnly, updateExtinguisherValidator, validate, extinguisherController.update);
router.delete('/:id', adminOnly, extinguisherController.delete);

// Customer routes
router.get('/my/extinguishers', customerOnly, extinguisherController.getMyExtinguishers);

export default router;
