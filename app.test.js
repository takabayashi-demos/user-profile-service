const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('GET /health', () => {
    it('returns healthy status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/v1/profile', () => {
    it('returns empty profiles initially', async () => {
      const res = await request(app).get('/api/v1/profile');
      expect(res.status).toBe(200);
      expect(res.body.profiles).toBeDefined();
      expect(res.body.total).toBeDefined();
    });

    it('respects limit parameter', async () => {
      const res = await request(app).get('/api/v1/profile?limit=10');
      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(10);
    });
  });

  describe('POST /api/v1/profile', () => {
    it('creates a profile with valid data', async () => {
      const profileData = {
        userId: 'user123',
        email: 'test@walmart.com',
        preferences: { theme: 'dark' }
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(profileData);

      expect(res.status).toBe(201);
      expect(res.body.userId).toBe('user123');
      expect(res.body.email).toBe('test@walmart.com');
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
    });

    it('rejects request with missing userId', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ email: 'test@walmart.com' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Missing required fields/);
    });

    it('rejects request with missing email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Missing required fields/);
    });

    it('rejects request with invalid data types', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 123, email: 'test@walmart.com' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/must be strings/);
    });
  });
});
