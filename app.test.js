const request = require('supertest');
const app = require('../app');
const { HTTP_STATUS } = require('../src/constants');

const RESPONSE_TIME_LIMIT_MS = 500;

describe('User Profile Service', () => {
  describe('GET /health', () => {
    test('returns status UP', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(HTTP_STATUS.OK);
      expect(res.body.status).toBe('UP');
    });
  });

  describe('GET /api/v1/profile', () => {
    test('returns a list of profiles', async () => {
      const res = await request(app).get('/api/v1/profile');
      expect(res.statusCode).toBe(HTTP_STATUS.OK);
      expect(Array.isArray(res.body.profiles || res.body.items)).toBe(true);
    });

    test('responds within acceptable time', async () => {
      const start = Date.now();
      await request(app).get('/api/v1/profile');
      expect(Date.now() - start).toBeLessThan(RESPONSE_TIME_LIMIT_MS);
    });
  });

  describe('POST /api/v1/profile', () => {
    test('rejects empty body with validation errors', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({});
      expect(res.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(res.body.errors).toBeDefined();
    });

    test('rejects profile with missing email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ name: 'Test User' });
      expect(res.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
    });

    test('rejects profile with invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ name: 'Test User', email: 'not-an-email' });
      expect(res.statusCode).toBe(HTTP_STATUS.BAD_REQUEST);
    });
  });
});
