import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { userRepository } from '../repositories/user.repository';
import { customerRepository } from '../repositories/customer.repository';
import { otpRepository, passwordResetRepository } from '../repositories/otp.repository';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { generateOTP, generateResetToken, calculateExpiryDate } from '../utils/helpers';
import {
  sendWelcomeEmail,
  sendEmailVerification,
  sendOtpEmail,
  sendForgotPasswordEmail,
  sendPasswordChangedEmail,
} from '../utils/emailService';
import { RegisterDto, LoginDto, ChangePasswordDto } from '../dto/auth.dto';
import { AppError } from '../middlewares/errorHandler';

export const authService = {
  register: async (dto: RegisterDto) => {
    const existingUser = await userRepository.findByEmail(dto.email);
    if (existingUser) throw new AppError('Email already registered', 400);

    const existingCustomer = await customerRepository.findByNationalId(dto.nationalId);
    if (existingCustomer) throw new AppError('National ID already registered', 400);

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = await userRepository.create({
      email: dto.email,
      password: hashedPassword,
      role: Role.CUSTOMER,
    });

    await customerRepository.create({
      userId: user.id,
      fullName: dto.fullName,
      nationalId: dto.nationalId,
      phoneNumber: dto.phoneNumber,
      address: dto.address,
    });

    const otp = generateOTP();
    await otpRepository.deleteByUserAndPurpose(user.id, 'EMAIL_VERIFICATION');
    await otpRepository.create({
      userId: user.id,
      otp,
      purpose: 'EMAIL_VERIFICATION',
      expiresAt: calculateExpiryDate(10),
    });

    await sendEmailVerification(dto.email, dto.fullName, otp);
    await sendWelcomeEmail(dto.email, dto.fullName);

    return { message: 'Registration successful. Please verify your email.' };
  },

  login: async (dto: LoginDto) => {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new AppError('Invalid credentials', 401);

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) throw new AppError('Invalid credentials', 401);

    if (!user.isEmailVerified) throw new AppError('Please verify your email first', 403);

    if (user.accountStatus !== 'ACTIVE')
      throw new AppError('Your account is suspended. Contact support.', 403);

    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const { password: _, ...userWithoutPassword } = user;
    return { accessToken, refreshToken, user: userWithoutPassword };
  },

  verifyEmail: async (email: string, otp: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError('User not found', 404);
    if (user.isEmailVerified) throw new AppError('Email already verified', 400);

    const otpRecord = await otpRepository.findValidOtp(user.id, otp, 'EMAIL_VERIFICATION');
    if (!otpRecord) throw new AppError('Invalid or expired OTP', 400);

    await otpRepository.markAsUsed(otpRecord.id);
    await userRepository.update(user.id, { isEmailVerified: true });

    return { message: 'Email verified successfully' };
  },

  resendOtp: async (email: string, purpose: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError('User not found', 404);

    const name = user.customer?.fullName || 'User';
    const otp = generateOTP();

    await otpRepository.deleteByUserAndPurpose(user.id, purpose);
    await otpRepository.create({
      userId: user.id,
      otp,
      purpose,
      expiresAt: calculateExpiryDate(10),
    });

    await sendOtpEmail(email, name, otp, purpose);
    return { message: 'OTP sent successfully' };
  },

  forgotPassword: async (email: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError('No account found with this email', 404);

    const token = generateResetToken();
    await passwordResetRepository.deleteByUserId(user.id);
    await passwordResetRepository.create({
      userId: user.id,
      token,
      expiresAt: calculateExpiryDate(60),
    });

    const name = user.customer?.fullName || 'User';
    await sendForgotPasswordEmail(email, name, token);
    return { message: 'Password reset email sent' };
  },

  resetPassword: async (token: string, newPassword: string) => {
    const resetRecord = await passwordResetRepository.findValidToken(token);
    if (!resetRecord) throw new AppError('Invalid or expired reset token', 400);

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await userRepository.update(resetRecord.userId, { password: hashedPassword });
    await passwordResetRepository.markAsUsed(resetRecord.id);

    const name = resetRecord.user.customer?.fullName || 'User';
    await sendPasswordChangedEmail(resetRecord.user.email, name);

    return { message: 'Password reset successfully' };
  },

  changePassword: async (userId: string, dto: ChangePasswordDto) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    const isValid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isValid) throw new AppError('Current password is incorrect', 400);

    const hashedPassword = await bcrypt.hash(dto.newPassword, 12);
    await userRepository.update(userId, { password: hashedPassword });

    const name = user.customer?.fullName || 'User';
    await sendPasswordChangedEmail(user.email, name);

    return { message: 'Password changed successfully' };
  },

  getProfile: async (userId: string) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  updateProfile: async (
    userId: string,
    data: Partial<{ fullName: string; phoneNumber: string; address: string }>
  ) => {
    const customer = await customerRepository.findByUserId(userId);
    if (!customer) throw new AppError('Customer profile not found', 404);

    const updated = await customerRepository.update(customer.id, data);
    const { password: _, ...userWithoutPassword } = updated.user;
    return { ...updated, user: userWithoutPassword };
  },
};
