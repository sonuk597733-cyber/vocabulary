import mongoose from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    dailyGoal: {
      type: Number,
      default: 100,
      min: 10,
      max: 500,
    },
    soundEnabled: {
      type: Boolean,
      default: true,
    },
    preferredLearningMode: {
      type: String,
      enum: ['meaning', 'pronunciation'],
      default: 'meaning',
    },
    sequentialUnlock: {
      type: Boolean,
      default: true,
    },
    speechRate: {
      type: Number,
      default: 0.9,
      min: 0.5,
      max: 1.5,
    },
    voiceURI: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('UserSettings', userSettingsSchema);
