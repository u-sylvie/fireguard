import { Request, Response, NextFunction } from 'express';
import { extinguisherService } from '../services/extinguisher.service';
import { customerRepository } from '../repositories/customer.repository';
import { AppError } from '../middlewares/errorHandler';

export const extinguisherController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await extinguisherService.create(req.body);
      res.status(201).json({ success: true, data: result, message: 'Fire extinguisher registered successfully' });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await extinguisherService.getAll({
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        status: req.query.status as string,
        customerId: req.query.customerId as string,
      });
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await extinguisherService.getById(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  getMyExtinguishers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await customerRepository.findByUserId(req.user!.userId);
      if (!customer) throw new AppError('Customer profile not found', 404);

      const result = await extinguisherService.getCustomerExtinguishers(customer.id, {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        status: req.query.status as string,
      });
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await extinguisherService.update(req.params.id, req.body);
      res.status(200).json({ success: true, data: result, message: 'Fire extinguisher updated successfully' });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await extinguisherService.delete(req.params.id);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  getStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await extinguisherService.getStats();
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  },
};
