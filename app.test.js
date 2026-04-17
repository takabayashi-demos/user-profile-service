const request = require('supertest');
const app = require('./app');

describe('Security Tests', () => {
  describe('Rate Limiting', () => {
    it('should enforce rate limits on API endpoints', async () => {
      const requests = [];
      for (let i = 0; i < 101; i++) {
        requests.push(
          request(app)
            .get('/api/v1/profile')
            .set('X-Forwarded-For', '1.2.3.4')
        );
      }
      
      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);
      
      expect(rateLimited.length).toBeGreaterThan(0);
    }, 30000);
  });

  describe('Input Validation', () => {
    it('should reject invalid email formats', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'user123',
          email: 'not-an-email'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Invalid email format');
    });

    it('should reject userId exceeding length limit', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'a'.repeat(101),
          email: 'valid@example.com'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('userId must be between 1 and 100 characters');
    });

    it('should reject email exceeding length limit', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'user123',
          email: 'a'.repeat(250) + '@example.com'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('email must not exceed 255 characters');
    });

    it('should sanitize and normalize email input', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: '  user123  ',
          email: '  Test.User@Example.COM  '
        });

      expect(response.status).toBe(201);
      expect(response.body.userId).toBe('user123');
      expect(response.body.email).toBe('test.user@example.com');
    });

    it('should validate preferences is an object', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'user123',
          email: 'test@example.com',
          preferences: 'not-an-object'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('preferences must be an object');
    });
  });

  describe('Security Headers', () => {
    it('should include security headers in response', async () => {
      const response = await request(app).get('/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
    });
  });
});
