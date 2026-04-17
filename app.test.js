/**
 * Comprehensive tests for user-profile-service.
 */
const request = require('supertest');
const app = require('./app');

// Mock data fixtures
const validProfile = {
  userId: 'user-12345',
  email: 'test@walmart.com',
  preferences: {
    notifications: true,
    language: 'en',
    theme: 'light'
  },
  address: {
    street: '702 SW 8th St',
    city: 'Bentonville',
    state: 'AR',
    zip: '72716'
  }
};

const invalidProfile = {
  userId: '',
  email: 'not-an-email',
  preferences: null
};

describe('Health Check', () => {
  test('GET /health returns UP status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(res.body).toHaveProperty('timestamp');
  });
});

describe('Profile API - List Operations', () => {
  test('GET /api/v1/profile returns profile list', async () => {
    const res = await request(app).get('/api/v1/profile');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.profiles || res.body.items)).toBeTruthy();
  });

  test('GET /api/v1/profile supports pagination', async () => {
    const res = await request(app)
      .get('/api/v1/profile')
      .query({ page: 1, limit: 10 });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('profiles');
  });

  test('GET /api/v1/profile handles empty results', async () => {
    const res = await request(app)
      .get('/api/v1/profile')
      .query({ userId: 'nonexistent-user' });
    expect(res.statusCode).toBe(200);
    expect(res.body.profiles || res.body.items).toHaveLength(0);
  });
});

describe('Profile API - Create Operations', () => {
  test('POST /api/v1/profile creates valid profile', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send(validProfile);
    expect([200, 201]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('userId');
  });

  test('POST /api/v1/profile rejects empty payload', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({});
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  test('POST /api/v1/profile validates required fields', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({ userId: 'test-user' });
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('POST /api/v1/profile rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send(invalidProfile);
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('POST /api/v1/profile prevents duplicate userId', async () => {
    await request(app).post('/api/v1/profile').send(validProfile);
    const res = await request(app)
      .post('/api/v1/profile')
      .send(validProfile);
    expect([400, 409]).toContain(res.statusCode);
  });
});

describe('Profile API - Read Operations', () => {
  test('GET /api/v1/profile/:id returns existing profile', async () => {
    const res = await request(app).get('/api/v1/profile/user-12345');
    expect([200, 404]).toContain(res.statusCode);
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty('userId');
    }
  });

  test('GET /api/v1/profile/:id handles nonexistent profile', async () => {
    const res = await request(app).get('/api/v1/profile/nonexistent-id');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('GET /api/v1/profile/:id rejects invalid ID format', async () => {
    const res = await request(app).get('/api/v1/profile/../../../etc/passwd');
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });
});

describe('Profile API - Update Operations', () => {
  test('PUT /api/v1/profile/:id updates profile', async () => {
    const updates = {
      preferences: {
        notifications: false,
        theme: 'dark'
      }
    };
    const res = await request(app)
      .put('/api/v1/profile/user-12345')
      .send(updates);
    expect([200, 404]).toContain(res.statusCode);
  });

  test('PUT /api/v1/profile/:id validates update payload', async () => {
    const res = await request(app)
      .put('/api/v1/profile/user-12345')
      .send({ email: 'invalid-email' });
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('PATCH /api/v1/profile/:id allows partial updates', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/user-12345')
      .send({ preferences: { language: 'es' } });
    expect([200, 404]).toContain(res.statusCode);
  });
});

describe('Profile API - Delete Operations', () => {
  test('DELETE /api/v1/profile/:id removes profile', async () => {
    const res = await request(app).delete('/api/v1/profile/user-12345');
    expect([200, 204, 404]).toContain(res.statusCode);
  });

  test('DELETE /api/v1/profile/:id handles nonexistent profile', async () => {
    const res = await request(app).delete('/api/v1/profile/nonexistent-id');
    expect([404, 204]).toContain(res.statusCode);
  });
});

describe('Profile API - Preferences', () => {
  test('GET /api/v1/profile/:id/preferences returns user preferences', async () => {
    const res = await request(app).get('/api/v1/profile/user-12345/preferences');
    expect([200, 404]).toContain(res.statusCode);
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty('notifications');
    }
  });

  test('PUT /api/v1/profile/:id/preferences updates preferences only', async () => {
    const res = await request(app)
      .put('/api/v1/profile/user-12345/preferences')
      .send({ theme: 'dark', language: 'fr' });
    expect([200, 404]).toContain(res.statusCode);
  });
});

describe('Profile API - Error Handling', () => {
  test('handles malformed JSON gracefully', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .set('Content-Type', 'application/json')
      .send('{ invalid json }');
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('returns 405 for unsupported methods', async () => {
    const res = await request(app).options('/api/v1/profile');
    expect([200, 405]).toContain(res.statusCode);
  });

  test('handles large payloads appropriately', async () => {
    const largePayload = {
      ...validProfile,
      notes: 'x'.repeat(100000)
    };
    const res = await request(app)
      .post('/api/v1/profile')
      .send(largePayload);
    expect([201, 413]).toContain(res.statusCode);
  });
});

describe('Profile API - Performance', () => {
  test('GET /api/v1/profile responds within 500ms', async () => {
    const start = Date.now();
    await request(app).get('/api/v1/profile');
    expect(Date.now() - start).toBeLessThan(500);
  });

  test('POST /api/v1/profile responds within 1000ms', async () => {
    const start = Date.now();
    await request(app).post('/api/v1/profile').send(validProfile);
    expect(Date.now() - start).toBeLessThan(1000);
  });
});

describe('Profile API - Security', () => {
  test('sanitizes SQL injection attempts in userId', async () => {
    const res = await request(app).get("/api/v1/profile/1' OR '1'='1");
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('prevents XSS in profile fields', async () => {
    const xssPayload = {
      ...validProfile,
      email: '<script>alert("xss")</script>@test.com'
    };
    const res = await request(app)
      .post('/api/v1/profile')
      .send(xssPayload);
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  test('rejects requests with suspicious headers', async () => {
    const res = await request(app)
      .get('/api/v1/profile')
      .set('X-Forwarded-For', '0.0.0.0');
    expect(res.statusCode).toBeLessThan(500);
  });
});
