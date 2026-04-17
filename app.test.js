const request = require('supertest');
const app = require('./app');

describe('Security Tests', () => {
  describe('Input Validation', () => {
    test('should reject invalid email format', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123', email: 'not-an-email' });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Invalid email format');
    });

    test('should reject email without @ symbol', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123', email: 'emailexample.com' });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Invalid email format');
    });

    test('should accept valid email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123', email: 'test@example.com' });
      
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('test@example.com');
    });

    test('should reject userId exceeding max length', async () => {
      const longUserId = 'a'.repeat(501);
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: longUserId, email: 'test@example.com' });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('exceeds maximum length');
    });
  });

  describe('XSS Protection', () => {
    test('should sanitize HTML tags in userId', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: '<script>alert(1)</script>', email: 'test@example.com' });
      
      expect(res.status).toBe(201);
      expect(res.body.userId).not.toContain('<script>');
      expect(res.body.userId).toContain('&lt;script&gt;');
    });

    test('should sanitize quotes in email', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user123', email: 'test"quote@example.com' });
      
      expect(res.status).toBe(201);
      expect(res.body.email).not.toContain('"');
      expect(res.body.email).toContain('&quot;');
    });
  });

  describe('Rate Limiting', () => {
    test('should allow requests under rate limit', async () => {
      const res = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user1', email: 'test1@example.com' });
      
      expect(res.status).toBe(201);
    });
  });

  describe('Security Headers', () => {
    test('should include security headers from helmet', async () => {
      const res = await request(app).get('/health');
      
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBeDefined();
    });
  });
});
