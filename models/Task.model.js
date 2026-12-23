import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['video', 'daily', 'survey', 'checkin'], default: 'daily' },
    reward: { type: Number, required: true, min: 0 },
    planRequired: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
    isActive: { type: Boolean, default: true },
    isDaily: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Task = mongoose.model('Task', taskSchema);
export default Task;