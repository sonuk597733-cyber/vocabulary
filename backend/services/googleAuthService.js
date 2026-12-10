import { OAuth2Client } from 'google-auth-library';

const VALID_ISSUERS = new Set([
  'accounts.google.com',
  'https://accounts.google.com',
]);

export async function verifyGoogleIdToken(idToken, expectedClientId = process.env.GOOGLE_CLIENT_ID) {
  if (!idToken || typeof idToken !== 'string') {
    const err = new Error('Google ID token is required.');
    err.status = 400;
    throw err;
  }

  if (!expectedClientId) {
    const err = new Error('GOOGLE_CLIENT_ID is not configured on the server.');
    err.status = 500;
    throw err;
  }

  const client = new OAuth2Client(expectedClientId);
  let ticket;
  try {
    ticket = await client.verifyIdToken({
      idToken,
      audience: expectedClientId,
    });
  } catch {
    const err = new Error('Invalid or expired Google ID token.');
    err.status = 401;
    throw err;
  }

  const payload = ticket.getPayload();
  if (!payload) {
    const err = new Error('Empty Google token payload.');
    err.status = 401;
    throw err;
  }

  if (!VALID_ISSUERS.has(payload.iss)) {
    const err = new Error('Invalid Google token issuer.');
    err.status = 401;
    throw err;
  }

  if (payload.aud !== expectedClientId) {
    const err = new Error('Google token audience mismatch.');
    err.status = 401;
    throw err;
  }

  if (!payload.email || payload.email_verified !== true) {
    const err = new Error('Google account email must be verified.');
    err.status = 403;
    throw err;
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    avatar: payload.picture || '',
  };
}
