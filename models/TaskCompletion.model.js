import mongoose from 'mongoose';

const taskCompletionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    rewardEarned: { type: Number, required: true },
    completedDate: { type: String, required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

taskCompletionSchema.index({ user: 1, task: 1, completedDate: 1 }, { unique: true });

const TaskCompletion = mongoose.model('TaskCompletion', taskCompletionSchema);
export default TaskCompletion;