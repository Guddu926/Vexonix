import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['Video', 'Daily', 'Survey'], default: 'Video' },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Completed'], default: 'Available' },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);