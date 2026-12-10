import mongoose from 'mongoose';

const learningProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    dayNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    meaningCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
    pronunciationCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
    completionStatus: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    meaningCursor: {
      type: Number,
      default: 0,
      min: 0,
    },
    pronunciationCursor: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

learningProgressSchema.index({ userId: 1, dayNumber: 1 }, { unique: true });

export default mongoose.model('LearningProgress', learningProgressSchema);
