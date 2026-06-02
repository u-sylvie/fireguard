export interface RegisterDto {
  fullName: string;
  nationalId: string;
  email: string;
  password: string;
  phoneNumber: string;
  address: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface VerifyOtpDto {
  email: string;
  otp: string;
  purpose: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface CreateAdminDto {
  fullName: string;
  email: string;
  password: string;
}
