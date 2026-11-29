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
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return mailTransporter;
}

function parseFromAddress(rawFrom) {
  const match = String(rawFrom || '').match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim() || 'Patel Matrimony', email: match[2].trim() };
  }
  return { name: 'Patel Matrimony', email: String(rawFrom || 'no-reply@patelmatrimony.in').trim() };
}

export async function sendEmail({ to, subject, text, html }) {
  const htmlBody = html || `<p>${text}</p>`;

  if (env.resendApiKey) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.smtpFrom,
        to: [to],
        subject,
        text,
        html: htmlBody,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`Resend email failed (${resp.status})${errText ? `: ${errText}` : ''}`);
    }
    return { delivered: true, mode: 'resend' };
  }

  if (env.brevoApiKey) {
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        'api-key': env.brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: parseFromAddress(env.smtpFrom),
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: htmlBody,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`Brevo email failed (${resp.status})${errText ? `: ${errText}` : ''}`);
    }
    return { delivered: true, mode: 'brevo' };
  }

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
    html: htmlBody,
  });
  return { delivered: true, mode: 'smtp' };
}

export async function sendSmsOtp({ mobile, otp }) {
  const provider = (env.smsProvider || 'console').toLowerCase();

  if (provider === 'console' || !env.smsApiKey) {
    if (env.nodeEnv !== 'test') {
      console.log(`[SMS:${provider}] To: ${mobile} | OTP: ${otp}`);
    }
    return { delivered: true, mode: 'console' };
  }

  if (provider === 'fast2sms') {
    const cleanNumber = String(mobile).replace(/\D/g, '').slice(-10);
    const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        authorization: env.smsApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: otp,
        numbers: cleanNumber,
      }),
    });
    if (!resp.ok) {
      throw new Error(`Fast2SMS delivery failed (${resp.status})`);
    }
    return { delivered: true, mode: 'fast2sms' };
  }

  if (provider === 'twilio' && env.smsAccountSid && env.smsFrom) {
    const authHeader = Buffer.from(`${env.smsAccountSid}:${env.smsApiKey}`).toString('base64');
    const body = new URLSearchParams({
      To: mobile,
      From: env.smsFrom,
      Body: `Your Patel Matrimony verification OTP is ${otp}. Valid for 10 minutes.`,
    });
    const resp = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.smsAccountSid}/Messages.json`,
      {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      }
    );
    if (!resp.ok) {
      throw new Error(`Twilio SMS delivery failed (${resp.status})`);
    }
    return { delivered: true, mode: 'twilio' };
  }

  if (provider === 'msg91' && env.smsTemplateId) {
    const cleanNumber = String(mobile).replace(/\D/g, '');
    const resp = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        authkey: env.smsApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: env.smsTemplateId,
        mobile: cleanNumber,
        otp,
      }),
    });
    if (!resp.ok) {
      throw new Error(`MSG91 SMS delivery failed (${resp.status})`);
    }
    return { delivered: true, mode: 'msg91' };
  }

  console.log(`[SMS:${provider}] Missing provider fields; fallback log for ${mobile} | OTP: ${otp}`);
  return { delivered: true, mode: 'console' };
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
