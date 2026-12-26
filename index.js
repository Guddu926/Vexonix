import 'dotenv/config';   // ✅ Sabse pehli line — kisi bhi import se pehle

import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';

import { apiLimiter } from './middleware/rateLimiter.middleware.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import connectDB from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import planRoutes from './routes/plan.routes.js';
import taskRoutes from './routes/task.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import teamRoutes from './routes/team.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import adminRoutes from './routes/admin.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import { startDailyPayoutJob } from './jobs/dailyPayout.job.js';
import { initSocket } from './socket/socket.js';
import uploadRoutes from './routes/upload.routes.js';
import kycRoutes from './routes/kyc.routes.js';
import sessionRoutes from './routes/session.routes.js';
import announcementRoutes from './routes/announcement.routes.js';
import supportTicketRoutes from './routes/supportTicket.routes.js';


const app = express();

// Security & common middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(compression());
app.use(morgan('dev'));

// Rate limiter only on API
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/kyc', kycRoutes);
// ... existing routes ke saath
app.use('/api/sessions', sessionRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/support', supportTicketRoutes);
// Health route
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Vexonix API is running...' });
});

// 404 handler (sirf ek baar)
app.use(notFound);

// Global error handler (sirf ek baar, sabse last)
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // ✅ Create HTTP server from Express app
    const httpServer = http.createServer(app);

    // ✅ Initialize Socket.IO with HTTP server
    initSocket(httpServer);

    // ✅ Listen using httpServer (not app.listen)
    httpServer.listen(PORT, () => {
      console.log(`🚀 Vexonix API + Socket.IO running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });

    // ✅ Start daily payout cron job
    startDailyPayoutJob();
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

export default app;