import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.model.js';
import Wallet from '../models/Wallet.model.js';
import Team from '../models/Team.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import Transaction from '../models/Transaction.model.js';
import Withdrawal from '../models/Withdrawal.model.js';
import PaymentRequest from '../models/PaymentRequest.model.js';
import Notification from '../models/Notification.model.js';

const ADMIN_EMAIL = 'erguddurajtechsunset1@gmail.com'; // ✅ Ye admin safe rahega

const cleanup = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Find all users except admin
    const usersToDelete = await User.find({ email: { $ne: ADMIN_EMAIL } });
    const userIds = usersToDelete.map((u) => u._id);

    console.log(`🔍 Found ${usersToDelete.length} test users to delete:`);
    usersToDelete.forEach((u) => console.log(`   - ${u.email} (${u.name})`));

    if (userIds.length === 0) {
      console.log('✅ No test users to delete');
      await mongoose.disconnect();
      process.exit(0);
    }

    // Delete related data
    const [wallets, teams, completions, txns, withdrawals, payments, notifs] =
      await Promise.all([
        Wallet.deleteMany({ user: { $in: userIds } }),
        Team.deleteMany({ leader: { $in: userIds } }),
        TaskCompletion.deleteMany({ user: { $in: userIds } }),
        Transaction.deleteMany({ user: { $in: userIds } }),
        Withdrawal.deleteMany({ user: { $in: userIds } }),
        PaymentRequest.deleteMany({ user: { $in: userIds } }),
        Notification.deleteMany({ user: { $in: userIds } }),
      ]);

    // Delete users
    const deletedUsers = await User.deleteMany({ _id: { $in: userIds } });

    console.log(`✅ Deleted ${deletedUsers.deletedCount} users`);
    console.log(`✅ Deleted ${wallets.deletedCount} wallets`);
    console.log(`✅ Deleted ${teams.deletedCount} teams`);
    console.log(`✅ Deleted ${completions.deletedCount} task completions`);
    console.log(`✅ Deleted ${txns.deletedCount} transactions`);
    console.log(`✅ Deleted ${withdrawals.deletedCount} withdrawals`);
    console.log(`✅ Deleted ${payments.deletedCount} payment requests`);
    console.log(`✅ Deleted ${notifs.deletedCount} notifications`);

    console.log('🎉 Cleanup complete! Admin user safe hai.');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Cleanup failed:', err.message);
    process.exit(1);
  }
};

cleanup();