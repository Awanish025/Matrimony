import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const isCloudinaryConfigured = Boolean(
  env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });
}

function hasValidImageMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPEG, PNG, and WebP profile photos are allowed.'));
    }
    return cb(null, true);
  },
});

export async function storeProfileImage(file, userId) {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'No image file provided.');
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    throw new ApiError(400, 'Unsupported image format.');
  }
  if (!hasValidImageMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(400, 'File contents do not match a valid JPEG, PNG, or WebP image.');
  }

  if (isCloudinaryConfigured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `patel-matrimony/profiles/${String(userId)}`,
          resource_type: 'image',
          transformation: [
            { width: 900, height: 1100, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, uploaded) => {
          if (error) return reject(error);
          return resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      provider: 'cloudinary',
    };
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext =
    file.mimetype === 'image/png'
      ? 'png'
      : file.mimetype === 'image/webp'
        ? 'webp'
        : 'jpg';
  const safeName = `pm-${crypto.randomUUID()}.${ext}`;
  const targetPath = path.join(UPLOADS_DIR, safeName);
  await fs.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    provider: 'local',
  };
}
