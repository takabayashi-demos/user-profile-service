/**
 * Tests for auth in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Auth API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/auth returns list', async () => {
    const res = await request(app).get('/api/v1/auth');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.auths || res.body.items)).toBeTruthy();
  });

  test('POST /api/v1/auth validates input', async () => {
    const res = await request(app)
      .post('/api/v1/auth')
      .send({});
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('response time < 500ms', async () => {
    const start = Date.now();
    await request(app).get('/api/v1/auth');
    expect(Date.now() - start).toBeLessThan(500);
  });
});
