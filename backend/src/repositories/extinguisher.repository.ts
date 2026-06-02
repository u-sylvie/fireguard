import prisma from '../config/database';
import { ExtinguisherStatus, ExtinguisherType } from '@prisma/client';

export const extinguisherRepository = {
  findById: (id: string) =>
    prisma.fireExtinguisher.findUnique({
      where: { id },
      include: { customer: { include: { user: true } } },
    }),

  findBySerialNumber: (serialNumber: string) =>
    prisma.fireExtinguisher.findUnique({ where: { serialNumber } }),

  create: (data: {
    customerId: string;
    serialNumber: string;
    type: ExtinguisherType;
    purchaseDate: Date;
    expiryDate: Date;
    status: ExtinguisherStatus;
    notes?: string;
  }) =>
    prisma.fireExtinguisher.create({
      data,
      include: { customer: { include: { user: true } } },
    }),

  update: (
    id: string,
    data: Partial<{
      serialNumber: string;
      type: ExtinguisherType;
      purchaseDate: Date;
      expiryDate: Date;
      status: ExtinguisherStatus;
      notes: string;
    }>
  ) =>
    prisma.fireExtinguisher.update({
      where: { id },
      data,
      include: { customer: { include: { user: true } } },
    }),

  delete: (id: string) => prisma.fireExtinguisher.delete({ where: { id } }),

  findMany: (params: {
    skip?: number;
    take?: number;
    search?: string;
    status?: ExtinguisherStatus;
    customerId?: string;
  }) =>
    prisma.fireExtinguisher.findMany({
      where: {
        ...(params.search
          ? {
              OR: [
                { serialNumber: { contains: params.search, mode: 'insensitive' } },
                { customer: { fullName: { contains: params.search, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.customerId ? { customerId: params.customerId } : {}),
      },
      skip: params.skip,
      take: params.take,
      include: { customer: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    }),

  count: (params: { search?: string; status?: ExtinguisherStatus; customerId?: string }) =>
    prisma.fireExtinguisher.count({
      where: {
        ...(params.search
          ? {
              OR: [
                { serialNumber: { contains: params.search, mode: 'insensitive' } },
                { customer: { fullName: { contains: params.search, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.customerId ? { customerId: params.customerId } : {}),
      },
    }),

  countAll: () => prisma.fireExtinguisher.count(),

  countByStatus: (status: ExtinguisherStatus) =>
    prisma.fireExtinguisher.count({ where: { status } }),

  findExpiring: (daysAhead: number) => {
    const now = new Date();
    const future = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    return prisma.fireExtinguisher.findMany({
      where: {
        expiryDate: { gte: now, lte: future },
        status: { not: ExtinguisherStatus.EXPIRED },
      },
      include: { customer: { include: { user: true } } },
    });
  },

  findExpired: () => {
    const now = new Date();
    return prisma.fireExtinguisher.findMany({
      where: {
        expiryDate: { lt: now },
        status: { not: ExtinguisherStatus.EXPIRED },
      },
      include: { customer: { include: { user: true } } },
    });
  },

  updateAllStatuses: async () => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Set expired
    await prisma.fireExtinguisher.updateMany({
      where: { expiryDate: { lt: now } },
      data: { status: ExtinguisherStatus.EXPIRED },
    });

    // Set expiring soon (within 30 days)
    await prisma.fireExtinguisher.updateMany({
      where: {
        expiryDate: { gte: now, lte: thirtyDaysFromNow },
      },
      data: { status: ExtinguisherStatus.EXPIRING_SOON },
    });

    // Set active (more than 30 days)
    await prisma.fireExtinguisher.updateMany({
      where: { expiryDate: { gt: thirtyDaysFromNow } },
      data: { status: ExtinguisherStatus.ACTIVE },
    });
  },
};
