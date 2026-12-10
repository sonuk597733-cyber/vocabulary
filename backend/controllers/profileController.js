import User from '../models/User.js';

export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.json({
      profile: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        totalXP: user.totalXP,
        level: user.level,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        createdAt: user.createdAt,
      },
    });
  } catch {
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
}

export async function updateProfile(req, res) {
  try {
    const { name, bio, avatar } = req.body || {};
    const updates = {};

    if (typeof name === 'string') {
      const trimmed = name.trim();
      if (!trimmed || trimmed.length > 80) {
        return res.status(400).json({ error: 'Name must be 1–80 characters.' });
      }
      updates.name = trimmed;
    }

    if (typeof bio === 'string') {
      if (bio.length > 240) {
        return res.status(400).json({ error: 'Bio must be 240 characters or less.' });
      }
      updates.bio = bio.trim();
    }

    if (typeof avatar === 'string') {
      if (avatar.length > 500) {
        return res.status(400).json({ error: 'Invalid avatar URL.' });
      }
      updates.avatar = avatar.trim();
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found.' });

    return res.json({
      profile: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        totalXP: user.totalXP,
        level: user.level,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        createdAt: user.createdAt,
      },
    });
  } catch {
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
}
