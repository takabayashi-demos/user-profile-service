const request = require('supertest');
const app = require('./app');

describe('GET /api/v1/profile/:userId', () => {
  it('should return 404 when profile not found', async () => {
    const res = await request(app)
      .get('/api/v1/profile/nonexistent-user')
      .expect(404);
    
    expect(res.body).toEqual({ error: 'Profile not found' });
  });

  it('should return profile when found', async () => {
    const createRes = await request(app)
      .post('/api/v1/profile')
      .send({
        userId: 'test-user-123',
        email: 'test@walmart.com',
        preferences: { theme: 'dark', notifications: true }
      })
      .expect(201);

    const res = await request(app)
      .get('/api/v1/profile/test-user-123')
      .expect(200);

    expect(res.body.userId).toBe('test-user-123');
    expect(res.body.email).toBe('test@walmart.com');
    expect(res.body.preferences).toEqual({ theme: 'dark', notifications: true });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
  });

  it('should return correct profile when multiple exist', async () => {
    await request(app)
      .post('/api/v1/profile')
      .send({ userId: 'user-a', email: 'a@walmart.com' });
    
    await request(app)
      .post('/api/v1/profile')
      .send({ userId: 'user-b', email: 'b@walmart.com' });

    const res = await request(app)
      .get('/api/v1/profile/user-b')
      .expect(200);

    expect(res.body.userId).toBe('user-b');
    expect(res.body.email).toBe('b@walmart.com');
  });
});
