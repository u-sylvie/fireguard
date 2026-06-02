import prisma from '../config/database';
import { Role, AccountStatus } from '@prisma/client';

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({ where: { id }, include: { customer: true } }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email }, include: { customer: true } }),

  create: (data: {
    email: string;
    password: string;
    role?: Role;
  }) => prisma.user.create({ data, include: { customer: true } }),

  update: (id: string, data: Partial<{ password: string; isEmailVerified: boolean; accountStatus: AccountStatus }>) =>
    prisma.user.update({ where: { id }, data }),

  delete: (id: string) => prisma.user.delete({ where: { id } }),

  findAll: (params: { skip?: number; take?: number; search?: string }) =>
    prisma.user.findMany({
      where: params.search
        ? {
            OR: [
              { email: { contains: params.search, mode: 'insensitive' } },
              { customer: { fullName: { contains: params.search, mode: 'insensitive' } } },
            ],
          }
        : undefined,
      skip: params.skip,
      take: params.take,
      include: { customer: true },
      orderBy: { createdAt: 'desc' },
    }),

  count: (search?: string) =>
    prisma.user.count({
      where: search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { customer: { fullName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : undefined,
    }),
};
