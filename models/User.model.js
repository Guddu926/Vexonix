import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },

    // ✅ Sponsor ID (numeric, unique, 6-digit)
    sponsorId: {
      type: String,
      unique: true,
      sparse: true, // allow null for legacy users
      trim: true,
    },

    // ✅ Legacy referralCode (keep for compatibility)
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
    },

    // ✅ Jisne refer kiya (sponsor)
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // ✅ Terms accepted
    isTermsAccepted: {
      type: Boolean,
      default: false,
    },

    role: { type: String, enum: ['member', 'admin'], default: 'member' },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
    planActivatedAt: { type: Date, default: null },
    wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet' },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date, default: null },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

// ✅ Hash password
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// ✅ Generate numeric sponsorId (6-digit) + referralCode
userSchema.pre('save', async function () {
  if (!this.sponsorId) {
    // Generate unique 6-digit number
    let id;
    let exists = true;
    while (exists) {
      id = Math.floor(100000 + Math.random() * 900000).toString();
      exists = await mongoose.model('User').exists({ sponsorId: id });
    }
    this.sponsorId = id;
  }
  if (!this.referralCode) {
    this.referralCode = 'VX' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;