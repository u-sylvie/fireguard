import { createTransporter } from '../config/email';
import { logger } from './logger';
import {
  getWelcomeEmailTemplate,
  getEmailVerificationTemplate,
  getOtpTemplate,
  getForgotPasswordTemplate,
  getPasswordChangedTemplate,
  getExpiryReminderTemplate,
  getExpiredAlertTemplate,
  getAdminRegistrationTemplate,
  getNewNotificationTemplate,
} from './emailTemplates';

const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error);
  }
};

export const sendWelcomeEmail = async (email: string, name: string): Promise<void> => {
  await sendEmail(email, 'Welcome to FireGuard! 🔥', getWelcomeEmailTemplate(name));
};

export const sendEmailVerification = async (
  email: string,
  name: string,
  otp: string
): Promise<void> => {
  await sendEmail(email, 'Verify Your Email - FireGuard', getEmailVerificationTemplate(name, otp));
};

export const sendOtpEmail = async (
  email: string,
  name: string,
  otp: string,
  purpose: string
): Promise<void> => {
  await sendEmail(email, `Your OTP Code - FireGuard`, getOtpTemplate(name, otp, purpose));
};

export const sendForgotPasswordEmail = async (
  email: string,
  name: string,
  resetToken: string
): Promise<void> => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  await sendEmail(email, 'Reset Your Password - FireGuard', getForgotPasswordTemplate(name, resetLink));
};

export const sendPasswordChangedEmail = async (email: string, name: string): Promise<void> => {
  await sendEmail(email, 'Password Changed Successfully - FireGuard', getPasswordChangedTemplate(name));
};

export const sendExpiryReminderEmail = async (
  email: string,
  name: string,
  serialNumber: string,
  expiryDate: string,
  daysLeft: number
): Promise<void> => {
  await sendEmail(
    email,
    `⏰ Fire Extinguisher Expiry Reminder - ${daysLeft} Days Left`,
    getExpiryReminderTemplate(name, serialNumber, expiryDate, daysLeft)
  );
};

export const sendExpiredAlertEmail = async (
  email: string,
  name: string,
  serialNumber: string,
  expiryDate: string
): Promise<void> => {
  await sendEmail(
    email,
    '🚨 URGENT: Fire Extinguisher Expired - FireGuard',
    getExpiredAlertTemplate(name, serialNumber, expiryDate)
  );
};

export const sendAdminRegistrationEmail = async (
  email: string,
  name: string,
  tempPassword: string
): Promise<void> => {
  await sendEmail(
    email,
    'Admin Account Created - FireGuard',
    getAdminRegistrationTemplate(name, email, tempPassword)
  );
};

export const sendNewNotificationEmail = async (
  email: string,
  name: string,
  title: string,
  message: string
): Promise<void> => {
  await sendEmail(email, `New Notification: ${title} - FireGuard`, getNewNotificationTemplate(name, title, message));
};
