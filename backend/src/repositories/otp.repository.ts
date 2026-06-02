import prisma from '../config/database';

export const otpRepository = {
  create: (data: { userId: string; otp: string; purpose: string; expiresAt: Date }) =>
    prisma.otpVerification.create({ data }),

  findValidOtp: (userId: string, otp: string, purpose: string) =>
    prisma.otpVerification.findFirst({
      where: {
        userId,
        otp,
        purpose,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    }),

  markAsUsed: (id: string) =>
    prisma.otpVerification.update({ where: { id }, data: { isUsed: true } }),

  deleteExpired: () =>
    prisma.otpVerification.deleteMany({ where: { expiresAt: { lt: new Date() } } }),

  deleteByUserAndPurpose: (userId: string, purpose: string) =>
    prisma.otpVerification.deleteMany({ where: { userId, purpose } }),
};

export const passwordResetRepository = {
  create: (data: { userId: string; token: string; expiresAt: Date }) =>
    prisma.passwordResetToken.create({ data }),

  findValidToken: (token: string) =>
    prisma.passwordResetToken.findFirst({
      where: { token, isUsed: false, expiresAt: { gt: new Date() } },
      include: { user: { include: { customer: true } } },
    }),

  markAsUsed: (id: string) =>
    prisma.passwordResetToken.update({ where: { id }, data: { isUsed: true } }),

  deleteByUserId: (userId: string) =>
    prisma.passwordResetToken.deleteMany({ where: { userId } }),
};
