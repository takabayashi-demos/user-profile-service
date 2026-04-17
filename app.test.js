const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('POST /api/v1/profile', () => {
    it('should create a new profile', async () => {
      const profile = {
        userId: 'user123',
        email: 'test@walmart.com',
        preferences: { theme: 'dark' }
      };
      
      const res = await request(app)
        .post('/api/v1/profile')
        .send(profile);
      
      expect(res.status).toBe(201);
      expect(res.body.userId).toBe('user123');
      expect(res.body.email).toBe('test@walmart.com');
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
    });

    it('should return 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user456' });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Missing required fields');
    });
  });

  describe('GET /api/v1/profile/:userId', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'testuser789',
          email: 'testuser@walmart.com',
          preferences: { notifications: true }
        });
    });

    it('should fetch profile by userId', async () => {
      const res = await request(app).get('/api/v1/profile/testuser789');
      
      expect(res.status).toBe(200);
      expect(res.body.userId).toBe('testuser789');
      expect(res.body.email).toBe('testuser@walmart.com');
      expect(res.body.preferences.notifications).toBe(true);
    });

    it('should return 404 for non-existent userId', async () => {
      const res = await request(app).get('/api/v1/profile/nonexistent');
      
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Profile not found');
    });
  });

  describe('GET /api/v1/profile', () => {
    it('should list all profiles', async () => {
      const res = await request(app).get('/api/v1/profile');
      
      expect(res.status).toBe(200);
      expect(res.body.profiles).toBeDefined();
      expect(res.body.total).toBeDefined();
      expect(Array.isArray(res.body.profiles)).toBe(true);
    });

    it('should respect limit parameter', async () => {
      const res = await request(app).get('/api/v1/profile?limit=5');
      
      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(5);
    });
  });
});
