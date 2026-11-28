import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Interest } from '../models/Interest.js';
import { Block } from '../models/Block.js';
import { verifyAccessToken } from '../utils/security.js';

export function setupSocketServer(httpServer) {
  const allowedOrigins = env.clientUrl
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').replace(/^Bearer\s+/i, '');

      if (!token) {
        return next(new Error('Authentication required for real-time connection.'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub);
      if (
        !user ||
        user.accountStatus !== 'active' ||
        (user.tokenVersion || 0) !== (decoded.tv ?? 0)
      ) {
        return next(new Error('Invalid or expired session.'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Unauthorized socket connection.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    socket.join(`user:${userId}`);

    socket.on('typing:status', async ({ recipientUserId, isTyping }) => {
      try {
        if (!recipientUserId) return;
        const [blocked, accepted] = await Promise.all([
          Block.findOne({
            $or: [
              { blockerUserId: userId, blockedUserId: recipientUserId },
              { blockerUserId: recipientUserId, blockedUserId: userId },
            ],
          }),
          Interest.findOne({
            status: 'accepted',
            $or: [
              { senderUserId: userId, receiverUserId: recipientUserId },
              { senderUserId: recipientUserId, receiverUserId: userId },
            ],
          }),
        ]);
        if (blocked || !accepted) return;

        io.to(`user:${String(recipientUserId)}`).emit('typing:update', {
          fromUserId: userId,
          isTyping: Boolean(isTyping),
        });
      } catch {
        // Ignore transient typing event errors
      }
    });
  });

  return io;
}
