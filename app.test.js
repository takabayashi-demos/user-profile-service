const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('GET /health', () => {
    it('should return health status with UP status', async () => {
      const res = await request(app).get('/health');
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'UP');
      expect(res.body).toHaveProperty('timestamp');
      expect(new Date(res.body.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('POST /api/v1/profile', () => {
    it('should create a new profile with complete data', async () => {
      const payload = {
        userId: 'user-' + Date.now(),
        email: 'test@walmart.com',
        preferences: { theme: 'dark', notifications: true }
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        userId: payload.userId,
        email: payload.email,
        preferences: payload.preferences
      });
      expect(res.body.id).toMatch(/^profile-\d+$/);
      expect(res.body.createdAt).toBeTruthy();
    });

    it('should create profile with empty preferences when not provided', async () => {
      const payload = {
        userId: 'user-' + Date.now(),
        email: 'minimal@walmart.com'
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.preferences).toEqual({});
    });

    it('should reject request missing userId', async () => {
      const payload = { email: 'test@walmart.com' };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Missing required fields');
    });

    it('should reject request missing email', async () => {
      const payload = { userId: 'user123' };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Missing required fields');
    });

    it('should reject non-string userId', async () => {
      const payload = {
        userId: 12345,
        email: 'test@walmart.com'
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('must be strings');
    });

    it('should reject non-string email', async () => {
      const payload = {
        userId: 'user123',
        email: null
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('must be strings');
    });

    it('should handle empty request body', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBeTruthy();
    });
  });

  describe('GET /api/v1/profile', () => {
    it('should return profiles list with total count', async () => {
      const res = await request(app).get('/api/v1/profile');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('profiles');
      expect(res.body).toHaveProperty('total');
      expect(Array.isArray(res.body.profiles)).toBe(true);
      expect(typeof res.body.total).toBe('number');
    });

    it('should respect limit query parameter', async () => {
      const res = await request(app).get('/api/v1/profile?limit=5');

      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(5);
    });

    it('should cap limit at 200', async () => {
      const res = await request(app).get('/api/v1/profile?limit=999');

      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(200);
    });

    it('should default to limit of 50', async () => {
      const res = await request(app).get('/api/v1/profile');

      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(50);
    });

    it('should handle invalid limit gracefully', async () => {
      const res = await request(app).get('/api/v1/profile?limit=invalid');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('profiles');
    });
  });
});
