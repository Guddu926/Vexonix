import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.model.js';

const assignSponsorIds = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected');

    const users = await User.find({ sponsorId: { $exists: false } });
    console.log(`Found ${users.length} users without sponsorId`);

    for (const user of users) {
      let id;
      let exists = true;
      while (exists) {
        id = Math.floor(100000 + Math.random() * 900000).toString();
        exists = await User.exists({ sponsorId: id });
      }
      user.sponsorId = id;
      await user.save({ validateBeforeSave: false });
      console.log(`✅ ${user.email} → ${id}`);
    }

    console.log('🎉 Done');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

assignSponsorIds();