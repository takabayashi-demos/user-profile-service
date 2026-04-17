const request = require('supertest');
const app = require('./app');

describe('User Profile Service', () => {
  describe('GET /health', () => {
    it('should return UP status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'UP');
      expect(res.body).toHaveProperty('timestamp');
      expect(new Date(res.body.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('GET /api/v1/profile', () => {
    beforeEach(async () => {
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/v1/profile')
          .send({
            userId: `user-${i}`,
            email: `user${i}@example.com`,
            preferences: { theme: 'dark' }
          });
      }
    });

    it('should return all profiles by default', async () => {
      const res = await request(app).get('/api/v1/profile');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('profiles');
      expect(res.body).toHaveProperty('total');
      expect(Array.isArray(res.body.profiles)).toBe(true);
    });

    it('should respect limit query parameter', async () => {
      const res = await request(app).get('/api/v1/profile?limit=2');
      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBe(2);
    });

    it('should cap limit at 200', async () => {
      const res = await request(app).get('/api/v1/profile?limit=500');
      expect(res.status).toBe(200);
      expect(res.body.profiles.length).toBeLessThanOrEqual(200);
    });

    it('should handle invalid limit gracefully', async () => {
      const res = await request(app).get('/api/v1/profile?limit=invalid');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('profiles');
    });

    it('should return most recent profiles when limit is applied', async () => {
      const res = await request(app).get('/api/v1/profile?limit=3');
      expect(res.status).toBe(200);
      const profiles = res.body.profiles;
      for (let i = 1; i < profiles.length; i++) {
        expect(new Date(profiles[i].createdAt).getTime())
          .toBeGreaterThanOrEqual(new Date(profiles[i - 1].createdAt).getTime());
      }
    });
  });

  describe('POST /api/v1/profile', () => {
    it('should create a profile with valid data', async () => {
      const profileData = {
        userId: 'user-123',
        email: 'test@example.com',
        preferences: { theme: 'dark', notifications: true }
      };

      const res = await request(app)
        .post('/api/v1/profile')
        .send(profileData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.id).toMatch(/^profile-\d+$/);
      expect(res.body.userId).toBe(profileData.userId);
      expect(res.body.email).toBe(profileData.email);
      expect(res.body.preferences).toEqual(profileData.preferences);
      expect(res.body).toHaveProperty('createdAt');
    });

    it('should create profile with minimal required fields', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-456', email: 'minimal@example.com' });

      expect(res.status).toBe(201);
      expect(res.body.preferences).toEqual({});
    });

    it('should reject request missing userId', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ email: 'test@example.com' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('Missing required fields');
    });

    it('should reject request missing email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-789' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('Missing required fields');
    });

    it('should reject request with non-string userId', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 12345, email: 'test@example.com' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('must be strings');
    });

    it('should reject request with non-string email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-999', email: 12345 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('must be strings');
    });

    it('should handle empty request body', async () => {
      const res = await request(app).post('/api/v1/profile').send({});
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should handle null request body', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .set('Content-Type', 'application/json')
        .send('null');
      expect(res.status).toBe(400);
    });

    it('should generate sequential profile IDs', async () => {
      const res1 = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-a', email: 'a@example.com' });
      const res2 = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-b', email: 'b@example.com' });

      const id1 = parseInt(res1.body.id.split('-')[1]);
      const id2 = parseInt(res2.body.id.split('-')[1]);
      expect(id2).toBe(id1 + 1);
    });
  });

  describe('Error handling', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/api/v1/unknown');
      expect(res.status).toBe(404);
    });

    it('should handle malformed JSON', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .set('Content-Type', 'application/json')
        .send('{invalid json}');
      expect(res.status).toBe(400);
    });
  });
});
