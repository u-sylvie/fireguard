import { ExtinguisherType } from '@prisma/client';

export interface CreateExtinguisherDto {
  customerId: string;
  serialNumber: string;
  type: ExtinguisherType;
  purchaseDate: string;
  expiryDate: string;
  notes?: string;
}

export interface UpdateExtinguisherDto {
  serialNumber?: string;
  type?: ExtinguisherType;
  purchaseDate?: string;
  expiryDate?: string;
  notes?: string;
}

export interface ExtinguisherQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerId?: string;
}
