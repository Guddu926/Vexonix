import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js'; 
import Plan from './models/Plan.js'; 

dotenv.config();

// Database se connect karein
connectDB();

const plans = [
  { 
    name: 'Starter', 
    price: 2000, 
    dailyEarning: 65, 
    features: ['Daily task access', 'Member dashboard', 'Activity tracking', 'Wallet view'] 
  },
  { 
    name: 'Advance', 
    price: 5900, 
    dailyEarning: 200, 
    features: ['Daily task access', 'Member dashboard', 'Activity tracking', 'Wallet view'] 
  },
  { 
    name: 'Professional', 
    price: 17000, 
    dailyEarning: 608, 
    features: ['Daily task access', 'Member dashboard', 'Activity tracking', 'Wallet view'] 
  },
  { 
    name: 'Premium', 
    price: 51000, 
    dailyEarning: 1950, 
    features: ['Daily task access', 'Member dashboard', 'Activity tracking', 'Wallet view'] 
  }
];

const importData = async () => {
  try {
    await Plan.deleteMany();
    await Plan.insertMany(plans);
    console.log('✅ Plans Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

importData();