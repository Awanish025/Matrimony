import { getDbStatus } from '../config/db.js';

export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    service: 'patel-matrimony-api',
    phase: 10,
    database: getDbStatus() ? 'mongodb' : 'memory-fallback',
    timestamp: new Date().toISOString(),
  });
}
