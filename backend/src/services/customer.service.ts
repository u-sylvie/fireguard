import bcrypt from 'bcryptjs';
import { Role, AccountStatus } from '@prisma/client';
import { customerRepository } from '../repositories/customer.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../middlewares/errorHandler';
import { CreateCustomerDto, UpdateCustomerDto, CustomerQueryDto } from '../dto/customer.dto';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { sendWelcomeEmail, sendEmailVerification } from '../utils/emailService';
import { otpRepository } from '../repositories/otp.repository';
import { generateOTP, calculateExpiryDate } from '../utils/helpers';

export const customerService = {
  createCustomer: async (dto: CreateCustomerDto) => {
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

    // Auto verify when admin creates
    await userRepository.update(user.id, { isEmailVerified: true });

    const customer = await customerRepository.create({
      userId: user.id,
      fullName: dto.fullName,
      nationalId: dto.nationalId,
      phoneNumber: dto.phoneNumber,
      address: dto.address,
    });

    await sendWelcomeEmail(dto.email, dto.fullName);

    const { password: _, ...userWithoutPassword } = customer.user;
    return { ...customer, user: userWithoutPassword };
  },

  getCustomers: async (query: CustomerQueryDto) => {
    const { page = 1, limit = 10, search, status } = query;
    const { skip, take } = getPaginationParams(page, limit);

    const [customers, total] = await Promise.all([
      customerRepository.findMany({ skip, take, search, status }),
      customerRepository.count({ search, status }),
    ]);

    const sanitized = customers.map((c) => {
      const { password: _, ...userWithoutPassword } = c.user;
      return { ...c, user: userWithoutPassword };
    });

    return createPaginatedResponse(sanitized, total, page, limit);
  },

  getCustomerById: async (id: string) => {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new AppError('Customer not found', 404);
    const { password: _, ...userWithoutPassword } = customer.user;
    return { ...customer, user: userWithoutPassword };
  },

  getCustomerByUserId: async (userId: string) => {
    const customer = await customerRepository.findByUserId(userId);
    if (!customer) throw new AppError('Customer not found', 404);
    const { password: _, ...userWithoutPassword } = customer.user;
    return { ...customer, user: userWithoutPassword };
  },

  updateCustomer: async (id: string, dto: UpdateCustomerDto) => {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new AppError('Customer not found', 404);

    const { accountStatus, ...customerData } = dto;

    if (accountStatus) {
      await userRepository.update(customer.userId, { accountStatus });
    }

    const updated = await customerRepository.update(id, customerData);
    const { password: _, ...userWithoutPassword } = updated.user;
    return { ...updated, user: userWithoutPassword };
  },

  deleteCustomer: async (id: string) => {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new AppError('Customer not found', 404);
    await userRepository.delete(customer.userId);
    return { message: 'Customer deleted successfully' };
  },

  getTotalCustomers: () => customerRepository.countAll(),
};
