import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['Starter', 'Advance', 'Professional', 'Premium'],
    },
    price: { type: Number, required: true, min: 0 },
    dailyAmount: { type: Number, required: true, min: 0 },
    features: [{ type: String, required: true }],
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Plan = mongoose.model('Plan', planSchema);
export default Plan;