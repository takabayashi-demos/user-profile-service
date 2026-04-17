const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('GET /health', () => {
    it('should return UP status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
    });
  });

  describe('POST /api/v1/profile', () => {
    it('should create a profile with valid data', async () => {
      const payload = {
        userId: 'user-123',
        email: 'test@example.com',
        preferences: { theme: 'dark' }
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.userId).toBe('user-123');
      expect(res.body.email).toBe('test@example.com');
    });

    it('should reject missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Missing required fields');
    });

    it('should enforce max profiles limit to prevent memory leak', async () => {
      const initialRes = await request(app).get('/api/v1/profile?limit=200');
      const initialCount = initialRes.body.total;

      for (let i = 0; i < 1005; i++) {
        await request(app)
          .post('/api/v1/profile')
          .send({
            userId: `user-${i}`,
            email: `user${i}@example.com`
          });
      }

      const finalRes = await request(app).get('/api/v1/profile?limit=200');
      expect(finalRes.body.total).toBeLessThanOrEqual(1000);
    });
  });
});
