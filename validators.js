/**
 * Tests for profile in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Profile API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/profile returns list', async () => {
    const res = await request(app).get('/api/v1/profile');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.profiles || res.body.items)).toBeTruthy();
  });

  test('POST /api/v1/profile validates input', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({});
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('response time < 500ms', async () => {
    const start = Date.now();
    await request(app).get('/api/v1/profile');
    expect(Date.now() - start).toBeLessThan(500);
  });
});
