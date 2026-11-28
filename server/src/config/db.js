import mongoose from 'mongoose';
import { env } from './env.js';

let isMongoConnected = false;

export async function connectDatabase() {
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    isMongoConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.warn(
      `[DB] MongoDB unavailable (${error.message}). Running with in-memory Phase 1 store until MongoDB is started.`
    );
    return false;
  }
}

export function getDbStatus() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}
