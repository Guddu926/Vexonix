import mongoose from 'mongoose';

const adminLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'CREATE_TASK',
        'UPDATE_TASK',
        'DELETE_TASK',
        'TOGGLE_TASK',
        'CREATE_PLAN',
        'UPDATE_PLAN',
        'DELETE_PLAN',
        'UPDATE_USER_ROLE',
        'TOGGLE_USER',
        'APPROVE_WITHDRAWAL',
        'REJECT_WITHDRAWAL',
        'APPROVE_PAYMENT', // ✅ Added
        'REJECT_PAYMENT',  // ✅ Added
      ],
    },
    targetModel: {
      type: String,
      enum: ['Task', 'Plan', 'User', 'Withdrawal', 'PaymentRequest'], // ✅ PaymentRequest added
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    changes: {
      type: mongoose.Schema.Types.Mixed, // before/after snapshot
      default: {},
    },
    ipAddress: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

adminLogSchema.index({ admin: 1, createdAt: -1 });
adminLogSchema.index({ targetModel: 1, targetId: 1 });

const AdminLog = mongoose.model('AdminLog', adminLogSchema);
export default AdminLog;