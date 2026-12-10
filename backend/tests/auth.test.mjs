import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server.js';
import { verifyGoogleIdToken } from '../services/googleAuthService.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../utils/tokenUtils.js';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-64-chars-minimum-length-check';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-64-chars-minimum-length-check';
process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';

async function request(app, method, path, headers = {}, body = null) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/health returns 200', async () => {
  const app = createApp();
  const res = await request(app, 'GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.ok, true);
  assert.equal(res.data.service, 'shabdsetu-backend');
});

test('Private endpoints reject unauthorized requests with 401', async () => {
  const app = createApp();
  for (const endpoint of ['/api/profile', '/api/progress', '/api/favorites', '/api/settings']) {
    const res = await request(app, 'GET', endpoint);
    assert.equal(res.status, 401, `Expected 401 on ${endpoint}`);
  }
});

test('Private endpoints reject invalid JWT access tokens', async () => {
  const app = createApp();
  const res = await request(app, 'GET', '/api/profile', {
    Authorization: 'Bearer invalid.jwt.token',
  });
  assert.equal(res.status, 401);
});

test('POST /api/auth/refresh and /logout enforce CSRF header', async () => {
  const app = createApp();
  const res1 = await request(app, 'POST', '/api/auth/refresh');
  assert.equal(res1.status, 403);

  const res2 = await request(app, 'POST', '/api/auth/logout');
  assert.equal(res2.status, 403);
});

test('verifyGoogleIdToken rejects missing or invalid tokens', async () => {
  await assert.rejects(
    () => verifyGoogleIdToken('', 'test-client-id.apps.googleusercontent.com'),
    /required/i
  );
  await assert.rejects(
    () => verifyGoogleIdToken('not-a-valid-google-token', 'test-client-id.apps.googleusercontent.com'),
    /Invalid or expired Google ID token/i
  );
});

test('Token signing, hashing, and verification work cleanly', () => {
  const fakeUser = { _id: '507f1f77bcf86cd799439011', role: 'user' };
  const access = signAccessToken(fakeUser);
  const refresh = signRefreshToken(fakeUser);

  const decodedAccess = verifyAccessToken(access);
  const decodedRefresh = verifyRefreshToken(refresh);
  assert.equal(decodedAccess.sub, fakeUser._id);
  assert.equal(decodedRefresh.sub, fakeUser._id);
  assert.equal(hashToken(refresh).length, 64);
});
