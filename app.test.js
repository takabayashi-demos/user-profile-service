const request = require('supertest');
const app = require('./app');

describe('Profile Service', () => {
  describe('GET /health', () => {
    it('should return UP status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
    });
  });

  describe('POST /api/v1/profile', () => {
    it('should create a profile', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123', email: 'test@example.com' });
      
      expect(res.status).toBe(201);
      expect(res.body.userId).toBe('user123');
      expect(res.body.email).toBe('test@example.com');
    });

    it('should reject missing fields', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123' });
      
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/profile', () => {
    beforeEach(async () => {
      for (let i = 1; i <= 10; i++) {
        await request(app)
          .post('/api/v1/profile')
          .send({ userId: `user${i}`, email: `user${i}@example.com` });
      }
    });

    it('should return profiles in chronological order', async () => {
      const res = await request(app).get('/api/v1/profile?limit=5');
      
      expect(res.status).toBe(200);
      expect(res.body.profiles).toHaveLength(5);
      expect(res.body.profiles[0].userId).toBe('user1');
      expect(res.body.profiles[4].userId).toBe('user5');
    });

    it('should support offset pagination', async () => {
      const res = await request(app).get('/api/v1/profile?limit=3&offset=5');
      
      expect(res.status).toBe(200);
      expect(res.body.profiles).toHaveLength(3);
      expect(res.body.profiles[0].userId).toBe('user6');
      expect(res.body.offset).toBe(5);
    });

    it('should respect limit parameter', async () => {
      const res = await request(app).get('/api/v1/profile?limit=3');
      
      expect(res.status).toBe(200);
      expect(res.body.profiles).toHaveLength(3);
    });
  });
});
