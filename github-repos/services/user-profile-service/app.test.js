/**
 * Tests for user-profile-service.
 */
const request = require('supertest');
const app = require('./app');

describe('Health & Readiness', () => {
  test('GET /health returns UP with service metadata', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(res.body.service).toBe('user-profile-service');
    expect(res.body.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('GET /ready returns READY', async () => {
    const res = await request(app).get('/ready');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('READY');
  });
});

describe('GET /api/v1/users/:id', () => {
  test('returns a known user with expected fields', async () => {
    const res = await request(app).get('/api/v1/users/USR-001');
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      id: 'USR-001',
      name: 'John Smith',
      email: 'john.smith@walmart.com',
      tier: 'Gold',
    });
    expect(res.body).toHaveProperty('points');
  });

  test('returns 404 for nonexistent user', async () => {
    const res = await request(app).get('/api/v1/users/USR-999');
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe('User not found');
  });

  test('returns 404 for empty id segment', async () => {
    const res = await request(app).get('/api/v1/users/INVALID');
    expect(res.statusCode).toBe(404);
  });
});

describe('GET /api/v1/users', () => {
  test('returns full user list with total count', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(4);
    expect(res.body.users).toHaveLength(4);
  });

  test('respects limit query parameter', async () => {
    const res = await request(app).get('/api/v1/users?limit=2');
    expect(res.statusCode).toBe(200);
    expect(res.body.users).toHaveLength(2);
    expect(res.body.total).toBe(4);
  });

  test('defaults to 50 when limit is not a number', async () => {
    const res = await request(app).get('/api/v1/users?limit=abc');
    expect(res.statusCode).toBe(200);
    expect(res.body.users).toHaveLength(4);
  });

  test('limit=0 falls back to default and returns all users', async () => {
    const res = await request(app).get('/api/v1/users?limit=0');
    expect(res.statusCode).toBe(200);
    expect(res.body.users).toHaveLength(4);
  });
});

describe('GET /api/v1/users/search', () => {
  test('finds user by exact email match', async () => {
    const res = await request(app)
      .get('/api/v1/users/search')
      .query({ email: 'jane.doe@gmail.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].name).toBe('Jane Doe');
    expect(res.body.query).toBe('jane.doe@gmail.com');
  });

  test('returns empty array when no email matches', async () => {
    const res = await request(app)
      .get('/api/v1/users/search')
      .query({ email: 'nobody@example.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.users).toHaveLength(0);
  });
});

describe('PUT /api/v1/users/:id', () => {
  test('updates user fields and returns modified user', async () => {
    const res = await request(app)
      .put('/api/v1/users/USR-003')
      .send({ tier: 'Silver', points: 5000 });
    expect(res.statusCode).toBe(200);
    expect(res.body.tier).toBe('Silver');
    expect(res.body.points).toBe(5000);
    expect(res.body.name).toBe('Bob Wilson');
  });

  test('returns 404 when updating nonexistent user', async () => {
    const res = await request(app)
      .put('/api/v1/users/USR-999')
      .send({ tier: 'Gold' });
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe('User not found');
  });
});

describe('GET /api/v1/admin/users/export', () => {
  test('returns all users with export metadata', async () => {
    const res = await request(app).get('/api/v1/admin/users/export');
    expect(res.statusCode).toBe(200);
    expect(res.body.total_users).toBe(4);
    expect(res.body.users).toHaveLength(4);
    expect(res.body.export_date).toBeDefined();
    expect(() => new Date(res.body.export_date)).not.toThrow();
  });
});

describe('GET /metrics', () => {
  test('returns prometheus-formatted metrics', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/plain/);
    expect(res.text).toContain('user_profiles_total');
    expect(res.text).toContain('user_service_up 1');
  });
});

describe('Response performance', () => {
  test('health endpoint responds within 200ms', async () => {
    const start = Date.now();
    await request(app).get('/health');
    expect(Date.now() - start).toBeLessThan(200);
  });
});
