import { ExtinguisherStatus } from '@prisma/client';
import { extinguisherRepository } from '../repositories/extinguisher.repository';
import { customerRepository } from '../repositories/customer.repository';
import { AppError } from '../middlewares/errorHandler';
import {
  CreateExtinguisherDto,
  UpdateExtinguisherDto,
  ExtinguisherQueryDto,
} from '../dto/extinguisher.dto';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';

const determineStatus = (expiryDate: Date): ExtinguisherStatus => {
  const now = new Date();
  const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (daysLeft <= 0) return ExtinguisherStatus.EXPIRED;
  if (daysLeft <= 30) return ExtinguisherStatus.EXPIRING_SOON;
  return ExtinguisherStatus.ACTIVE;
};

export const extinguisherService = {
  create: async (dto: CreateExtinguisherDto) => {
    const customer = await customerRepository.findById(dto.customerId);
    if (!customer) throw new AppError('Customer not found', 404);

    const existing = await extinguisherRepository.findBySerialNumber(dto.serialNumber);
    if (existing) throw new AppError('Serial number already exists', 400);

    const expiryDate = new Date(dto.expiryDate);
    const status = determineStatus(expiryDate);

    return extinguisherRepository.create({
      customerId: dto.customerId,
      serialNumber: dto.serialNumber,
      type: dto.type,
      purchaseDate: new Date(dto.purchaseDate),
      expiryDate,
      status,
      notes: dto.notes,
    });
  },

  getAll: async (query: ExtinguisherQueryDto) => {
    const { page = 1, limit = 10, search, status, customerId } = query;
    const { skip, take } = getPaginationParams(page, limit);

    const statusEnum = status ? (status as ExtinguisherStatus) : undefined;

    const [extinguishers, total] = await Promise.all([
      extinguisherRepository.findMany({ skip, take, search, status: statusEnum, customerId }),
      extinguisherRepository.count({ search, status: statusEnum, customerId }),
    ]);

    return createPaginatedResponse(extinguishers, total, page, limit);
  },

  getById: async (id: string) => {
    const extinguisher = await extinguisherRepository.findById(id);
    if (!extinguisher) throw new AppError('Fire extinguisher not found', 404);
    return extinguisher;
  },

  update: async (id: string, dto: UpdateExtinguisherDto) => {
    const extinguisher = await extinguisherRepository.findById(id);
    if (!extinguisher) throw new AppError('Fire extinguisher not found', 404);

    if (dto.serialNumber && dto.serialNumber !== extinguisher.serialNumber) {
      const existing = await extinguisherRepository.findBySerialNumber(dto.serialNumber);
      if (existing) throw new AppError('Serial number already exists', 400);
    }

    const updateData: Record<string, unknown> = { ...dto };
    if (dto.purchaseDate) updateData.purchaseDate = new Date(dto.purchaseDate);
    if (dto.expiryDate) {
      const expiryDate = new Date(dto.expiryDate);
      updateData.expiryDate = expiryDate;
      updateData.status = determineStatus(expiryDate);
    }

    return extinguisherRepository.update(id, updateData as Parameters<typeof extinguisherRepository.update>[1]);
  },

  delete: async (id: string) => {
    const extinguisher = await extinguisherRepository.findById(id);
    if (!extinguisher) throw new AppError('Fire extinguisher not found', 404);
    await extinguisherRepository.delete(id);
    return { message: 'Fire extinguisher deleted successfully' };
  },

  getStats: async () => {
    const [total, active, expiringSoon, expired] = await Promise.all([
      extinguisherRepository.countAll(),
      extinguisherRepository.countByStatus(ExtinguisherStatus.ACTIVE),
      extinguisherRepository.countByStatus(ExtinguisherStatus.EXPIRING_SOON),
      extinguisherRepository.countByStatus(ExtinguisherStatus.EXPIRED),
    ]);
    return { total, active, expiringSoon, expired };
  },

  getCustomerExtinguishers: async (customerId: string, query: ExtinguisherQueryDto) => {
    const { page = 1, limit = 10, search, status } = query;
    const { skip, take } = getPaginationParams(page, limit);
    const statusEnum = status ? (status as ExtinguisherStatus) : undefined;

    const [extinguishers, total] = await Promise.all([
      extinguisherRepository.findMany({ skip, take, search, status: statusEnum, customerId }),
      extinguisherRepository.count({ search, status: statusEnum, customerId }),
    ]);

    return createPaginatedResponse(extinguishers, total, page, limit);
  },
};
