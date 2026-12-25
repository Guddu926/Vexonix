import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import logger from '../config/logger.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // ✅ Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication error: No token'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email role');

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      };

      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, name, role } = socket.user;
    logger.info(`🔌 Socket connected: ${name} (${id}) [${role}]`);

    // Join personal room (user-specific events)
    socket.join(`user:${id}`);

    // Join admin room (if admin)
    if (role === 'admin') {
      socket.join('admins');
      logger.info(`👑 Admin socket joined: ${name}`);
    }

    // Send welcome event
    socket.emit('connected', {
      message: 'Connected to VEXONIX real-time',
      userId: id,
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      logger.info(`🔌 Socket disconnected: ${name} (${id})`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};