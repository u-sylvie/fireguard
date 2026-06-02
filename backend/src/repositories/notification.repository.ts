import prisma from '../config/database';

export const notificationRepository = {
  create: (data: { userId: string; title: string; message: string }) =>
    prisma.notification.create({ data }),

  findById: (id: string) => prisma.notification.findUnique({ where: { id } }),

  findByUserId: (userId: string, params: { skip?: number; take?: number }) =>
    prisma.notification.findMany({
      where: { userId },
      skip: params.skip,
      take: params.take,
      orderBy: { createdAt: 'desc' },
    }),

  countByUserId: (userId: string) => prisma.notification.count({ where: { userId } }),

  countUnreadByUserId: (userId: string) =>
    prisma.notification.count({ where: { userId, isRead: false } }),

  markAsRead: (id: string) =>
    prisma.notification.update({ where: { id }, data: { isRead: true } }),

  markAllAsRead: (userId: string) =>
    prisma.notification.updateMany({ where: { userId }, data: { isRead: true } }),

  findAll: (params: { skip?: number; take?: number }) =>
    prisma.notification.findMany({
      skip: params.skip,
      take: params.take,
      include: { user: { include: { customer: true } } },
      orderBy: { createdAt: 'desc' },
    }),

  countAll: () => prisma.notification.count(),

  delete: (id: string) => prisma.notification.delete({ where: { id } }),
};
