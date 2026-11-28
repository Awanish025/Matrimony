import { io } from 'socket.io-client';
import { TOKEN_STORAGE_KEY } from './api.js';

let socketInstance = null;
const SOCKET_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') || '/';

export function connectSocket() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return null;

  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.disconnect();
  }

  socketInstance = io(SOCKET_ORIGIN, {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  return socketInstance;
}

export function getSocket() {
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
