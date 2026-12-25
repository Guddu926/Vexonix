import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';

const debug = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected');

  const email = 'erguddurajtechsunset+test1@gmail.com';
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('🔍 User:', user.name, user.email);
  console.log('🔍 Hash:', user.password);
  console.log('🔍 Hash starts with $2:', user.password?.startsWith('$2'));

  const isMatch = await bcrypt.compare('Password123', user.password);
  console.log('🔍 bcrypt.compare("Password123"):', isMatch);

  await mongoose.disconnect();
  process.exit(0);
};

debug();