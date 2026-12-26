import mongoose from 'mongoose';

const blacklistTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true, // ✅ unique index yahan
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reason: {
      type: String,
      enum: ['logout', 'force-logout', 'password-change', 'security'],
      default: 'logout',
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// ✅ Sirf TTL index — token unique index field definition se handle ho raha hai
blacklistTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const BlacklistToken = mongoose.model('BlacklistToken', blacklistTokenSchema);
export default BlacklistToken;