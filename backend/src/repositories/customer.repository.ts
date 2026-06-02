import prisma from '../config/database';
import { AccountStatus } from '@prisma/client';

export const customerRepository = {
  findById: (id: string) =>
    prisma.customer.findUnique({
      where: { id },
      include: { user: true, fireExtinguishers: true },
    }),

  findByUserId: (userId: string) =>
    prisma.customer.findUnique({
      where: { userId },
      include: { user: true, fireExtinguishers: true },
    }),

  findByNationalId: (nationalId: string) =>
    prisma.customer.findUnique({ where: { nationalId } }),

  create: (data: {
    userId: string;
    fullName: string;
    nationalId: string;
    phoneNumber: string;
    address: string;
  }) =>
    prisma.customer.create({
      data,
      include: { user: true },
    }),

  update: (
    id: string,
    data: Partial<{ fullName: string; phoneNumber: string; address: string }>
  ) =>
    prisma.customer.update({
      where: { id },
      data,
      include: { user: true },
    }),

  delete: (id: string) => prisma.customer.delete({ where: { id } }),

  findMany: (params: {
    skip?: number;
    take?: number;
    search?: string;
    status?: AccountStatus;
  }) =>
    prisma.customer.findMany({
      where: {
        ...(params.search
          ? {
              OR: [
                { fullName: { contains: params.search, mode: 'insensitive' } },
                { nationalId: { contains: params.search, mode: 'insensitive' } },
                { user: { email: { contains: params.search, mode: 'insensitive' } } },
                { phoneNumber: { contains: params.search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(params.status ? { user: { accountStatus: params.status } } : {}),
      },
      skip: params.skip,
      take: params.take,
      include: {
        user: true,
        fireExtinguishers: true,
      },
      orderBy: { createdAt: 'desc' },
    }),

  count: (params: { search?: string; status?: AccountStatus }) =>
    prisma.customer.count({
      where: {
        ...(params.search
          ? {
              OR: [
                { fullName: { contains: params.search, mode: 'insensitive' } },
                { nationalId: { contains: params.search, mode: 'insensitive' } },
                { user: { email: { contains: params.search, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(params.status ? { user: { accountStatus: params.status } } : {}),
      },
    }),

  countAll: () => prisma.customer.count(),
};
