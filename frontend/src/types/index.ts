export type Role = 'ADMIN' | 'CUSTOMER';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type ExtinguisherStatus = 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED';
export type ExtinguisherType = 'DRY_POWDER' | 'CO2' | 'FOAM' | 'WATER' | 'WET_CHEMICAL' | 'CLEAN_AGENT';

export interface User {
  id: string;
  email: string;
  role: Role;
  isEmailVerified: boolean;
  accountStatus: AccountStatus;
  createdAt: string;
  customer?: Customer;
}

export interface Customer {
  id: string;
  userId: string;
  fullName: string;
  nationalId: string;
  phoneNumber: string;
  address: string;
  createdAt: string;
  user?: User;
  fireExtinguishers?: FireExtinguisher[];
}

export interface FireExtinguisher {
  id: string;
  customerId: string;
  serialNumber: string;
  type: ExtinguisherType;
  purchaseDate: string;
  expiryDate: string;
  status: ExtinguisherStatus;
  notes?: string;
  createdAt: string;
  customer?: Customer;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  user?: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalExtinguishers: number;
  activeExtinguishers: number;
  expiringSoon: number;
  expired: number;
  totalNotificationsSent: number;
}

export interface CustomerDashboardStats {
  totalExtinguishers: number;
  activeExtinguishers: number;
  expiringSoon: number;
  expired: number;
  recentNotifications: Notification[];
  unreadNotifications: number;
}
