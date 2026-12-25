import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';

const resetPassword = async (email, newPassword) => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    if (!email || !newPassword) {
      console.log('❌ Usage: node seeders/resetPassword.js <email> <newPassword>');
      process.exit(1);
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log('❌ User not found:', email);
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`🔍 Found user: ${user.name} (${user.email})`);

    const salt = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(newPassword, salt);

    // Bypass pre-save hook by direct update
    await User.updateOne({ email }, { $set: { password: hashed } });

    console.log(`✅ Password reset successful for: ${user.email}`);
    console.log(`🔑 New password: ${newPassword}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

resetPassword(process.argv[2], process.argv[3]);