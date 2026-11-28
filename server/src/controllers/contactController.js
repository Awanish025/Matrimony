import { z } from 'zod';
import { ContactInquiry } from '../models/ContactInquiry.js';
import { getDbStatus } from '../config/db.js';

const memoryInquiries = [];

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9\s-]{8,15})?$/, 'Please provide a valid phone number')
    .optional()
    .or(z.literal('')),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export async function submitContactInquiry(req, res, next) {
  try {
    const payload = req.validatedBody;

    if (getDbStatus()) {
      const inquiry = await ContactInquiry.create(payload);
      return res.status(201).json({
        success: true,
        message: 'Thank you for reaching out. Our Patel Matrimony support team will respond within 24 hours.',
        data: { id: inquiry._id, createdAt: inquiry.createdAt },
      });
    }

    const record = {
      id: `INQ-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryInquiries.push(record);

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out. Our Patel Matrimony support team will respond within 24 hours.',
      data: { id: record.id, createdAt: record.createdAt },
    });
  } catch (err) {
    next(err);
  }
}
