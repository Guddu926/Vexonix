import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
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

dotenv.config({ override: true });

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

// Health route
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Vexonix API is running...' });
});

// 404 handler (imported from middleware, NO duplicate)
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);
app.use(notFound);
app.use(errorHandler);  // ✅ sirf reference, bracket NAHI
const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Vexonix API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
startDailyPayoutJob();  // ✅ Start the daily payout job

export default app;