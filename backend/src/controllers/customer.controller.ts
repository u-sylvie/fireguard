import { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/customer.service';

export const customerController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.createCustomer(req.body);
      res.status(201).json({ success: true, data: result, message: 'Customer created successfully' });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.getCustomers({
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        status: req.query.status as any,
      });
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.getCustomerById(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  getMyProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.getCustomerByUserId(req.user!.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.updateCustomer(req.params.id, req.body);
      res.status(200).json({ success: true, data: result, message: 'Customer updated successfully' });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await customerService.deleteCustomer(req.params.id);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },
};
