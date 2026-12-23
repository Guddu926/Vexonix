import mongoose from 'mongoose';

const payoutLogSchema = new mongoose.Schema(
  {
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['running', 'completed', 'failed'],
      default: 'running',
    },
    triggeredBy: {
      type: String,
      enum: ['cron', 'admin'],
      default: 'cron',
    },
    totalUsers: { type: Number, default: 0 },
    processed: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    errors: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        error: String,
      },
    ],
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const PayoutLog = mongoose.model('PayoutLog', payoutLogSchema);
export default PayoutLog;