import 'dotenv/config';
import mongoose from 'mongoose';
import Plan from '../models/Plan.model.js';
import Task from '../models/Task.model.js';
import logger from '../config/logger.js';

// ===============================
// PLANS DATA
// ===============================
const plans = [
  {
    name: 'Starter',
    price: 2000,
    dailyAmount: 65, // ✅ Plan.model.js ke hisaab se dailyAmount
    order: 1,
    features: [
      'Daily task access',
      'Member dashboard',
      'Activity tracking',
      'Wallet view',
    ],
    isActive: true,
  },
  {
    name: 'Advance',
    price: 5900,
    dailyAmount: 200,
    order: 2,
    features: [
      'Daily task access',
      'Member dashboard',
      'Activity tracking',
      'Wallet view',
    ],
    isActive: true,
  },
  {
    name: 'Professional',
    price: 17000,
    dailyAmount: 608,
    order: 3,
    features: [
      'Daily task access',
      'Member dashboard',
      'Activity tracking',
      'Wallet view',
    ],
    isActive: true,
  },
  {
    name: 'Premium',
    price: 51000,
    dailyAmount: 1950,
    order: 4,
    features: [
      'Daily task access',
      'Member dashboard',
      'Activity tracking',
      'Wallet view',
    ],
    isActive: true,
  },
];

// ===============================
// TASKS DATA
// ===============================
const tasks = [
  {
    title: 'Video Task',
    description: 'Watch a short video and earn reward',
    type: 'video',
    reward: 10,
    planRequired: null, // ✅ Sabhi plans ke liye available
    isActive: true,
    isDaily: true,
    order: 1,
  },
  {
    title: 'Daily Check-in',
    description: 'Complete your daily check-in',
    type: 'checkin',
    reward: 5,
    planRequired: null,
    isActive: true,
    isDaily: true,
    order: 2,
  },
  {
    title: 'Survey Task',
    description: 'Complete a quick survey',
    type: 'survey',
    reward: 15,
    planRequired: null,
    isActive: true,
    isDaily: true,
    order: 3,
  },
  {
    title: 'Team Activity',
    description: 'View team activity and earn reward',
    type: 'daily',
    reward: 5,
    planRequired: null,
    isActive: true,
    isDaily: true,
    order: 4,
  },
];

// ===============================
// SEED DATABASE
// ===============================
const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    logger.info('✅ MongoDB Connected for seeding');

    // Clear existing data
    await Plan.deleteMany({});
    await Task.deleteMany({});
    logger.info('🗑️  Old plans and tasks cleared');

    // Insert new data
    const insertedPlans = await Plan.insertMany(plans);
    const insertedTasks = await Task.insertMany(tasks);

    logger.info(`✅ Inserted ${insertedPlans.length} plans`);
    logger.info(`✅ Inserted ${insertedTasks.length} tasks`);
    logger.info('🎉 Database seeded successfully');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error(`❌ Seed failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

seedDB();