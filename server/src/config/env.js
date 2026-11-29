import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/patel_matrimony',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'patel_matrimony_dev_jwt_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  smtpHost: process.env.SMTP_HOST || process.env.MAIL_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || process.env.MAIL_PORT) || 587,
  smtpUser: process.env.SMTP_USER || process.env.MAIL_USER || '',
  smtpPass: process.env.SMTP_PASS || process.env.MAIL_PASS || '',
  smtpFrom: process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.MAIL_FROM || 'Patel Matrimony <no-reply@patelmatrimony.in>',
  resendApiKey: process.env.RESEND_API_KEY || '',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  smsProvider: process.env.SMS_PROVIDER || 'console',
  smsApiKey: process.env.SMS_API_KEY || '',
  smsAccountSid: process.env.SMS_ACCOUNT_SID || '',
  smsSenderId: process.env.SMS_SENDER_ID || 'PATELM',
  smsFrom: process.env.SMS_FROM || '',
  smsTemplateId: process.env.SMS_TEMPLATE_ID || '',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET || '',
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL || 'admin@patelmatrimony.in',
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || 'Admin@Patel2026!',
};
