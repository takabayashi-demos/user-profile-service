const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('POST /api/v1/profile', () => {
    it('should create a new profile successfully', async () => {
      const payload = {
        userId: 'user123',
        email: 'test@example.com',
        preferences: { theme: 'dark' }
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload)
        .expect(201);

      expect(res.body).toMatchObject({
        userId: 'user123',
        email: 'test@example.com',
        preferences: { theme: 'dark' }
      });
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
    });

    it('should return 409 when userId already exists', async () => {
      const payload = {
        userId: 'duplicate-user',
        email: 'first@example.com'
      };

      await request(app)
        .post('/api/v1/profile')
        .send(payload)
        .expect(201);

      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'duplicate-user', email: 'different@example.com' })
        .expect(409);

      expect(res.body.error).toBe('Profile with this userId already exists');
    });

    it('should return 409 when email already exists', async () => {
      const payload = {
        userId: 'user-one',
        email: 'shared@example.com'
      };

      await request(app)
        .post('/api/v1/profile')
        .send(payload)
        .expect(201);

      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-two', email: 'shared@example.com' })
        .expect(409);

      expect(res.body.error).toBe('Profile with this email already exists');
    });

    it('should return 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'test' })
        .expect(400);

      expect(res.body.error).toContain('Missing required fields');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.status).toBe('UP');
      expect(res.body.timestamp).toBeDefined();
    });
  });
});
