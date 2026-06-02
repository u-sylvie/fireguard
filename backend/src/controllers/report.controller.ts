import { Request, Response, NextFunction } from 'express';
import { customerRepository } from '../repositories/customer.repository';
import { extinguisherRepository } from '../repositories/extinguisher.repository';
import { notificationRepository } from '../repositories/notification.repository';
import { ExtinguisherStatus } from '@prisma/client';

export const reportController = {
  customerReport: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customers = await customerRepository.findMany({ skip: 0, take: 1000 });
      const sanitized = customers.map((c) => {
        const { password: _, ...user } = c.user;
        return {
          id: c.id,
          fullName: c.fullName,
          nationalId: c.nationalId,
          email: user.email,
          phoneNumber: c.phoneNumber,
          address: c.address,
          accountStatus: user.accountStatus,
          extinguisherCount: c.fireExtinguishers.length,
          createdAt: c.createdAt,
        };
      });
      res.status(200).json({ success: true, data: sanitized, total: sanitized.length });
    } catch (error) {
      next(error);
    }
  },

  extinguisherReport: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const extinguishers = await extinguisherRepository.findMany({ skip: 0, take: 10000 });
      const data = extinguishers.map((e) => ({
        id: e.id,
        serialNumber: e.serialNumber,
        type: e.type,
        customerName: e.customer.fullName,
        customerEmail: e.customer.user.email,
        purchaseDate: e.purchaseDate,
        expiryDate: e.expiryDate,
        status: e.status,
        createdAt: e.createdAt,
      }));
      res.status(200).json({ success: true, data, total: data.length });
    } catch (error) {
      next(error);
    }
  },

  expiringReport: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const extinguishers = await extinguisherRepository.findMany({
        skip: 0,
        take: 10000,
        status: ExtinguisherStatus.EXPIRING_SOON,
      });
      res.status(200).json({ success: true, data: extinguishers, total: extinguishers.length });
    } catch (error) {
      next(error);
    }
  },

  expiredReport: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const extinguishers = await extinguisherRepository.findMany({
        skip: 0,
        take: 10000,
        status: ExtinguisherStatus.EXPIRED,
      });
      res.status(200).json({ success: true, data: extinguishers, total: extinguishers.length });
    } catch (error) {
      next(error);
    }
  },

  notificationReport: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notifications = await notificationRepository.findAll({ skip: 0, take: 10000 });
      res.status(200).json({ success: true, data: notifications, total: notifications.length });
    } catch (error) {
      next(error);
    }
  },
};
