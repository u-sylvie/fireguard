import cron from 'node-cron';
import { extinguisherRepository } from '../repositories/extinguisher.repository';
import { notificationService } from './notification.service';
import {
  sendExpiryReminderEmail,
  sendExpiredAlertEmail,
} from '../utils/emailService';
import { formatDate, getDaysUntilExpiry } from '../utils/helpers';
import { logger } from '../utils/logger';

const checkExpiryNotifications = async () => {
  try {
    logger.info('Running expiry check scheduler...');
    await extinguisherRepository.updateAllStatuses();

    // Check 30 days ahead
    const expiring30 = await extinguisherRepository.findExpiring(30);
    for (const ext of expiring30) {
      const daysLeft = getDaysUntilExpiry(ext.expiryDate);
      if ([30, 14, 7].includes(daysLeft)) {
        const user = ext.customer.user;
        const name = ext.customer.fullName;
        const title = `Expiry Reminder: ${ext.serialNumber}`;
        const message = `Your fire extinguisher with serial number ${ext.serialNumber} will expire in ${daysLeft} day${daysLeft === 1 ? '' : 's'} (${formatDate(ext.expiryDate)}). Please contact the company for renewal or replacement.`;

        await notificationService.create(user.id, title, message, false);
        await sendExpiryReminderEmail(
          user.email,
          name,
          ext.serialNumber,
          formatDate(ext.expiryDate),
          daysLeft
        );
        logger.info(`Expiry reminder sent for ${ext.serialNumber} (${daysLeft} days left)`);
      }
    }

    // Check expired
    const justExpired = await extinguisherRepository.findExpired();
    for (const ext of justExpired) {
      const user = ext.customer.user;
      const name = ext.customer.fullName;
      const title = `URGENT: Extinguisher Expired - ${ext.serialNumber}`;
      const message = `Your fire extinguisher with serial number ${ext.serialNumber} has EXPIRED as of ${formatDate(ext.expiryDate)}. Please contact the company immediately for replacement.`;

      await notificationService.create(user.id, title, message, false);
      await sendExpiredAlertEmail(user.email, name, ext.serialNumber, formatDate(ext.expiryDate));
      logger.info(`Expired alert sent for ${ext.serialNumber}`);
    }

    logger.info('Expiry check completed');
  } catch (error) {
    logger.error('Scheduler error:', error);
  }
};

export const startScheduler = () => {
  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', checkExpiryNotifications, {
    scheduled: true,
    timezone: 'Africa/Kigali',
  });

  logger.info('Expiry notification scheduler started (runs daily at 8 AM)');
};

export const runManualCheck = () => checkExpiryNotifications();
