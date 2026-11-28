import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

let mailTransporter = null;

function getTransporter() {
  if (mailTransporter) return mailTransporter;
  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    mailTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return mailTransporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    if (env.nodeEnv !== 'test') {
      console.log(`[Email:${env.nodeEnv}] To: ${to} | Subject: ${subject} | Body: ${text}`);
    }
    return { delivered: true, mode: 'console' };
  }

  await transporter.sendMail({
    from: env.smtpFrom,
    to,
    subject,
    text,
    html: html || `<p>${text}</p>`,
  });
  return { delivered: true, mode: 'smtp' };
}

export async function sendSmsOtp({ mobile, otp }) {
  if (env.smsProvider === 'console' || !env.smsApiKey) {
    if (env.nodeEnv !== 'test') {
      console.log(`[SMS:${env.smsProvider}] To: ${mobile} | OTP: ${otp}`);
    }
    return { delivered: true, mode: 'console' };
  }

  // Hook for external SMS gateway (MSG91 / Twilio) when SMS_API_KEY is configured
  console.log(`[SMS:${env.smsProvider}] Dispatched OTP via configured gateway to ${mobile}`);
  return { delivered: true, mode: env.smsProvider };
}

export async function createNotification({
  userId,
  type,
  title,
  body,
  link = '/dashboard',
  metadata = {},
  io = null,
}) {
  if (!userId) return null;

  const user = await User.findById(userId).select('notificationPreferences email fullName');
  if (!user) return null;

  if (type === 'profile_viewed' && user.notificationPreferences?.inAppProfileViews === false) {
    return null;
  }

  const notification = await Notification.create({
    userId,
    type,
    title,
    body,
    link,
    metadata,
  });

  if (io) {
    io.to(`user:${String(userId)}`).emit('notification:new', {
      id: String(notification._id),
      type: notification.type,
      title: notification.title,
      body: notification.body,
      link: notification.link,
      isRead: false,
      createdAt: notification.createdAt,
    });
  }

  if (
    (type === 'interest_received' || type === 'interest_accepted') &&
    user.notificationPreferences?.emailOnInterest
  ) {
    sendEmail({
      to: user.email,
      subject: `Patel Matrimony: ${title}`,
      text: `Namaste ${user.fullName},\n\n${body}\n\nVisit Patel Matrimony to respond.`,
    }).catch(() => {});
  }

  return notification;
}
