
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes.js';
import planRoutes from './routes/planRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

import {
  notFound,
  errorHandler,
} from './middleware/errorMiddleware.js';

import connectDB from './config/db.js';

// Load .env file
dotenv.config({ override: true });
await connectDB();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/tasks', taskRoutes);

// Home route
app.get('/', (req, res) => {
  res.send('Vexonix API is running...');
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Read PORT from .env
// const PORT = Number(process.env.PORT) || 5000;

// Start server
// const startServer = async () => {
//   try {
//     await connectDB();

//     app.listen(PORT, () => {
//       console.log(
//         `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
//       );
//     });
//   } catch (error) {
//     console.error('❌ Server startup failed:', error.message);
//     process.exit(1);
//   }
// };

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
    // Log the PORT from .env and the actual server port
    // database connection is established in connectDB function
    
  console.log('PORT from .env:', process.env.PORT);
  console.log('Actual server port:', server.address().port);
});

// startServer();

export default app;
