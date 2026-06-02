export const getBaseTemplate = (content: string): string => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FireGuard</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; color: #333; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #dc2626, #b91c1c); padding: 32px 40px; text-align: center; }
    .header img { width: 60px; height: 60px; margin-bottom: 12px; }
    .header h1 { color: #ffffff; font-size: 26px; font-weight: 700; letter-spacing: 1px; }
    .header p { color: rgba(255,255,255,0.85); font-size: 13px; margin-top: 4px; }
    .body { padding: 40px; }
    .body h2 { font-size: 22px; color: #1a1a2e; margin-bottom: 16px; }
    .body p { font-size: 15px; line-height: 1.7; color: #555; margin-bottom: 16px; }
    .btn { display: inline-block; padding: 14px 32px; background: #dc2626; color: #ffffff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 8px 0; }
    .otp-box { background: #fef2f2; border: 2px dashed #dc2626; border-radius: 10px; text-align: center; padding: 24px; margin: 24px 0; }
    .otp-code { font-size: 42px; font-weight: 800; color: #dc2626; letter-spacing: 10px; }
    .otp-note { font-size: 13px; color: #888; margin-top: 8px; }
    .info-table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    .info-table td { padding: 10px 14px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
    .info-table td:first-child { font-weight: 600; color: #444; width: 40%; }
    .alert-box { background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px 20px; border-radius: 4px; margin: 20px 0; }
    .alert-box p { color: #b91c1c; font-weight: 600; margin: 0; }
    .warning-box { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 4px; margin: 20px 0; }
    .warning-box p { color: #92400e; font-weight: 600; margin: 0; }
    .success-box { background: #f0fdf4; border-left: 4px solid #16a34a; padding: 16px 20px; border-radius: 4px; margin: 20px 0; }
    .success-box p { color: #15803d; font-weight: 600; margin: 0; }
    .footer { background: #f8fafc; padding: 24px 40px; text-align: center; border-top: 1px solid #e9ecef; }
    .footer p { font-size: 12px; color: #9ca3af; line-height: 1.6; }
    .footer a { color: #dc2626; text-decoration: none; }
    .divider { height: 1px; background: #f0f0f0; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔥 FireGuard</h1>
      <p>Fire Extinguisher Management System</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} FireGuard. All rights reserved.</p>
      <p>This is an automated email. Please do not reply directly to this email.</p>
      <p><a href="#">Privacy Policy</a> · <a href="#">Terms of Service</a> · <a href="#">Contact Support</a></p>
    </div>
  </div>
</body>
</html>
`;

export const getWelcomeEmailTemplate = (name: string): string =>
  getBaseTemplate(`
    <h2>Welcome to FireGuard, ${name}! 🎉</h2>
    <p>Your account has been successfully created. We're thrilled to have you on board!</p>
    <div class="success-box">
      <p>✅ Your account is now active and ready to use.</p>
    </div>
    <p>With FireGuard, you can:</p>
    <ul style="padding-left: 20px; margin-bottom: 16px; color: #555; line-height: 2;">
      <li>View and manage your fire extinguishers</li>
      <li>Receive expiry reminders and alerts</li>
      <li>Track your safety compliance</li>
    </ul>
    <p>If you have any questions or need assistance, feel free to contact our support team.</p>
    <p>Stay safe,<br/><strong>The FireGuard Team</strong></p>
`);

export const getEmailVerificationTemplate = (name: string, otp: string): string =>
  getBaseTemplate(`
    <h2>Verify Your Email Address</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Thank you for registering with FireGuard. Please use the OTP below to verify your email address:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
      <div class="otp-note">This code expires in 10 minutes</div>
    </div>
    <p>If you did not create an account with FireGuard, please ignore this email.</p>
    <p>Best regards,<br/><strong>FireGuard Security Team</strong></p>
`);

export const getOtpTemplate = (name: string, otp: string, purpose: string): string =>
  getBaseTemplate(`
    <h2>Your Verification Code</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Use the following OTP code for <strong>${purpose}</strong>:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
      <div class="otp-note">This code expires in 10 minutes</div>
    </div>
    <p>For security reasons, do not share this code with anyone.</p>
    <p>Best regards,<br/><strong>FireGuard Security Team</strong></p>
`);

export const getForgotPasswordTemplate = (name: string, resetLink: string): string =>
  getBaseTemplate(`
    <h2>Reset Your Password</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>We received a request to reset your FireGuard account password. Click the button below to set a new password:</p>
    <p style="text-align: center; margin: 32px 0;">
      <a href="${resetLink}" class="btn">Reset Password</a>
    </p>
    <div class="alert-box">
      <p>⚠️ This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
    </div>
    <p>If the button doesn't work, copy and paste this link into your browser:</p>
    <p style="word-break: break-all; font-size: 12px; color: #888;">${resetLink}</p>
    <p>Best regards,<br/><strong>FireGuard Security Team</strong></p>
`);

export const getPasswordChangedTemplate = (name: string): string =>
  getBaseTemplate(`
    <h2>Password Changed Successfully</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <div class="success-box">
      <p>✅ Your FireGuard account password has been successfully changed.</p>
    </div>
    <p>This change was made on <strong>${new Date().toLocaleString()}</strong>.</p>
    <div class="alert-box">
      <p>🔐 If you did not make this change, please contact our support team immediately.</p>
    </div>
    <p>Best regards,<br/><strong>FireGuard Security Team</strong></p>
`);

export const getExpiryReminderTemplate = (
  name: string,
  serialNumber: string,
  expiryDate: string,
  daysLeft: number
): string =>
  getBaseTemplate(`
    <h2>Fire Extinguisher Expiry Reminder</h2>
    <p>Dear <strong>${name}</strong>,</p>
    <div class="warning-box">
      <p>⏰ Your fire extinguisher is expiring in <strong>${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong>!</p>
    </div>
    <p>Here are the details of your expiring extinguisher:</p>
    <table class="info-table">
      <tr><td>Serial Number</td><td><strong>${serialNumber}</strong></td></tr>
      <tr><td>Expiry Date</td><td><strong>${expiryDate}</strong></td></tr>
      <tr><td>Days Remaining</td><td><strong style="color: #f59e0b;">${daysLeft} days</strong></td></tr>
    </table>
    <p>Please contact us to arrange for renewal or replacement of your fire extinguisher to ensure your continued safety and compliance.</p>
    <p style="text-align: center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}" class="btn">View My Extinguishers</a>
    </p>
    <p>Best regards,<br/><strong>FireGuard Team</strong></p>
`);

export const getExpiredAlertTemplate = (
  name: string,
  serialNumber: string,
  expiryDate: string
): string =>
  getBaseTemplate(`
    <h2>⚠️ Fire Extinguisher Expired</h2>
    <p>Dear <strong>${name}</strong>,</p>
    <div class="alert-box">
      <p>🚨 Your fire extinguisher has EXPIRED and must be replaced immediately!</p>
    </div>
    <p>Details of your expired extinguisher:</p>
    <table class="info-table">
      <tr><td>Serial Number</td><td><strong>${serialNumber}</strong></td></tr>
      <tr><td>Expiry Date</td><td><strong style="color: #dc2626;">${expiryDate}</strong></td></tr>
      <tr><td>Status</td><td><strong style="color: #dc2626;">EXPIRED</strong></td></tr>
    </table>
    <p>An expired fire extinguisher may not function properly in an emergency. Please contact us <strong>immediately</strong> for replacement.</p>
    <p style="text-align: center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}" class="btn">Contact Us Now</a>
    </p>
    <p>Best regards,<br/><strong>FireGuard Team</strong></p>
`);

export const getAdminRegistrationTemplate = (name: string, email: string, tempPassword: string): string =>
  getBaseTemplate(`
    <h2>Admin Account Created</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>An admin account has been created for you on FireGuard. Here are your login credentials:</p>
    <table class="info-table">
      <tr><td>Email</td><td><strong>${email}</strong></td></tr>
      <tr><td>Temporary Password</td><td><strong>${tempPassword}</strong></td></tr>
    </table>
    <div class="alert-box">
      <p>⚠️ Please change your password immediately after your first login.</p>
    </div>
    <p style="text-align: center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}/login" class="btn">Login to FireGuard</a>
    </p>
    <p>Best regards,<br/><strong>FireGuard System</strong></p>
`);

export const getNewNotificationTemplate = (name: string, title: string, message: string): string =>
  getBaseTemplate(`
    <h2>New Notification</h2>
    <p>Dear <strong>${name}</strong>,</p>
    <p>You have a new notification on your FireGuard dashboard:</p>
    <div class="info-table" style="background: #f8fafc; border-radius: 8px; padding: 16px; margin: 16px 0;">
      <p style="font-weight: 700; color: #1a1a2e; margin-bottom: 8px;">${title}</p>
      <p style="color: #555; margin: 0;">${message}</p>
    </div>
    <p style="text-align: center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}/notifications" class="btn">View Notifications</a>
    </p>
    <p>Best regards,<br/><strong>FireGuard Team</strong></p>
`);
