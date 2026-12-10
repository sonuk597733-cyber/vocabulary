import User from '../models/User.js';
import UserSettings from '../models/UserSettings.js';
import { verifyGoogleIdToken } from '../services/googleAuthService.js';
import {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokenUtils.js';

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    totalXP: user.totalXP,
    level: user.level,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    migrationVersion: user.migrationVersion,
    createdAt: user.createdAt,
  };
}

export async function googleLogin(req, res) {
  try {
    const { idToken } = req.body || {};
    const profile = await verifyGoogleIdToken(idToken);

    let user = await User.findOne({ googleId: profile.googleId }).select(
      '+refreshTokenHashes'
    );

    if (!user) {
      // Safely link verified email account if one already exists
      user = await User.findOne({ email: profile.email }).select(
        '+refreshTokenHashes'
      );
      if (user) {
        user.googleId = profile.googleId;
        if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
      } else {
        user = new User({
          googleId: profile.googleId,
          email: profile.email,
          name: profile.name,
          avatar: profile.avatar,
        });
      }
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    const rtHash = hashToken(refreshToken);

    user.refreshTokenHashes = [...(user.refreshTokenHashes || []).slice(-4), rtHash];
    await user.save();

    // Ensure default settings exist
    await UserSettings.updateOne(
      { userId: user._id },
      { $setOnInsert: { userId: user._id } },
      { upsert: true }
    );

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
    return res.json({
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || 'Google login failed.' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch {
    return res.status(500).json({ error: 'Failed to load authenticated user.' });
  }
}

export async function refreshSession(req, res) {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawToken) {
      return res.status(401).json({ error: 'Refresh token missing.' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawToken);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token.' });
    }

    const user = await User.findById(decoded.sub).select('+refreshTokenHashes');
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }

    const oldHash = hashToken(rawToken);
    if (!user.refreshTokenHashes.includes(oldHash)) {
      // Possible token reuse: invalidate all sessions
      user.refreshTokenHashes = [];
      await user.save();
      res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
      return res.status(401).json({ error: 'Session invalidated. Please sign in again.' });
    }

    // Rotate refresh token
    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    const newHash = hashToken(newRefreshToken);

    user.refreshTokenHashes = [
      ...user.refreshTokenHashes.filter((h) => h !== oldHash).slice(-4),
      newHash,
    ];
    await user.save();

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getRefreshCookieOptions());
    return res.json({
      accessToken: newAccessToken,
      user: sanitizeUser(user),
    });
  } catch {
    return res.status(500).json({ error: 'Failed to refresh session.' });
  }
}

export async function logoutSession(req, res) {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawToken) {
      try {
        const decoded = verifyRefreshToken(rawToken);
        const oldHash = hashToken(rawToken);
        await User.updateOne(
          { _id: decoded.sub },
          { $pull: { refreshTokenHashes: oldHash } }
        );
      } catch {
        // Clear cookie even if token was expired
      }
    }
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Logout failed.' });
  }
}
