import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureSeedData } from './utils/seedData.js';
import { setupSocketServer } from './socket/socketServer.js';

async function startServer() {
  const httpServer = http.createServer(app);
  const io = setupSocketServer(httpServer);
  app.set('io', io);

  httpServer.listen(env.port, () => {
    console.log(
      `[Server] Patel Matrimony API + Socket.IO running on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const connected = await connectDatabase();
  if (connected) {
    await ensureSeedData();
  }
}

startServer();
