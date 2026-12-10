import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    achievementKey: {
      type: String,
      required: true,
      trim: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
    },
    unlockedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

achievementSchema.index({ userId: 1, achievementKey: 1 }, { unique: true });

export default mongoose.model('Achievement', achievementSchema);
