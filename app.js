/**
 * Tests for audit in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Audit API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/audit returns list', async () => {
    const res = await request(app).get('/api/v1/audit');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.audits || res.body.items)).toBeTruthy();
  });

  test('POST /api/v1/audit validates input', async () => {
    const res = await request(app)
      .post('/api/v1/audit')
      .send({});
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('response time < 500ms', async () => {
    const start = Date.now();
    await request(app).get('/api/v1/audit');
    expect(Date.now() - start).toBeLessThan(500);
  });
});


# --- docs: update README with new endpoints ---
/**
 * Profile handler for user-profile-service.
 * Manages GDPR export operations.
 */
const { EventEmitter } = require('events');

class ProfileHandler extends EventEmitter {
  constructor(options = {}) {
