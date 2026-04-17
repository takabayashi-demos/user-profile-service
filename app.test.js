const request = require('supertest');
const app = require('./app');

describe('user-profile-service', () => {
  describe('POST /api/v1/profile', () => {
    it('should create a new profile successfully', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({
          userId: 'user-123',
          email: 'test@example.com',
          preferences: { theme: 'dark' }
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.userId).toBe('user-123');
      expect(response.body.email).toBe('test@example.com');
    });

    it('should return 409 when creating duplicate profile with same userId', async () => {
      const profileData = {
        userId: 'user-456',
        email: 'duplicate@example.com'
      };

      await request(app)
        .post('/api/v1/profile')
        .send(profileData);

      const response = await request(app)
        .post('/api/v1/profile')
        .send(profileData);

      expect(response.status).toBe(409);
      expect(response.body.error).toBe('Profile with this userId already exists');
      expect(response.body).toHaveProperty('existingProfileId');
    });

    it('should return 400 when userId is missing', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({ email: 'test@example.com' });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should return 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .send({ userId: 'user-789' });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Missing required fields');
    });
  });

  describe('GET /api/v1/profile', () => {
    it('should return list of profiles', async () => {
      const response = await request(app).get('/api/v1/profile');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('profiles');
      expect(response.body).toHaveProperty('total');
      expect(Array.isArray(response.body.profiles)).toBe(true);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('UP');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
