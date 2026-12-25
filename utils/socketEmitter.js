import { getIO } from '../socket/socket.js';

// ===============================
// EMIT TO SPECIFIC USER
// ===============================
export const emitToUser = (userId, event, data) => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit(event, data);
  } catch (err) {
    console.error('Socket emitToUser failed:', err.message);
  }
};

// ===============================
// EMIT TO ALL ADMINS
// ===============================
export const emitToAdmins = (event, data) => {
  try {
    const io = getIO();
    io.to('admins').emit(event, data);
  } catch (err) {
    console.error('Socket emitToAdmins failed:', err.message);
  }
};

// ===============================
// EMIT TO ALL USERS
// ===============================
export const emitToAll = (event, data) => {
  try {
    const io = getIO();
    io.emit(event, data);
  } catch (err) {
    console.error('Socket emitToAll failed:', err.message);
  }
};