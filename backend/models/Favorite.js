import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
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
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, wordId: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);
