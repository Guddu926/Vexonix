import mongoose from 'mongoose';

const taskTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['video', 'daily', 'survey', 'checkin'],
      default: 'daily',
    },
    reward: {
      type: Number,
      required: true,
      min: 0,
    },
    planRequired: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
      default: null,
    },
    recurrence: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'once'],
      default: 'daily',
    },
    dayOfWeek: {
      type: Number, // 0-6 (Sunday-Saturday) for weekly
      min: 0,
      max: 6,
      default: null,
    },
    dayOfMonth: {
      type: Number, // 1-31 for monthly
      min: 1,
      max: 31,
      default: null,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastGeneratedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

taskTemplateSchema.index({ isActive: 1, recurrence: 1 });

const TaskTemplate = mongoose.model('TaskTemplate', taskTemplateSchema);
export default TaskTemplate;