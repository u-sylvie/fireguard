import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

export const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
};

export const verifyEmailConnection = async (): Promise<void> => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    logger.info('Email service connected successfully');
  } catch (error) {
    logger.warn('Email service connection failed. Emails will not be sent.', error);
  }
};
