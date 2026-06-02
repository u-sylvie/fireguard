import { AccountStatus } from '@prisma/client';

export interface CreateCustomerDto {
  fullName: string;
  nationalId: string;
  email: string;
  password: string;
  phoneNumber: string;
  address: string;
}

export interface UpdateCustomerDto {
  fullName?: string;
  phoneNumber?: string;
  address?: string;
  accountStatus?: AccountStatus;
}

export interface CustomerQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  status?: AccountStatus;
}
