import { verifyAccessToken } from '../utils/tokenUtils.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing.' });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.userId = decoded.sub;
    req.userRole = decoded.role || 'user';
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired access token.' });
  }
}
