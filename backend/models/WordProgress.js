import mongoose from 'mongoose';

const wordProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    wordId: {
      type: String,
      required: true,
      trim: true,
    },
    meaningStatus: {
      type: String,
      enum: ['unlearned', 'learned'],
      default: 'unlearned',
    },
    pronunciationStatus: {
      type: String,
      enum: ['unattempted', 'practiced'],
      default: 'unattempted',
    },
    bestSpeakingScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    correctAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastPracticedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

wordProgressSchema.index({ userId: 1, wordId: 1 }, { unique: true });

export default mongoose.model('WordProgress', wordProgressSchema);
