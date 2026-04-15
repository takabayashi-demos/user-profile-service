const request = require('supertest');
const app = require('./app');

describe('Profile API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/profile returns list', async () => {
    const res = await request(app).get('/api/v1/profile');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.profiles)).toBeTruthy();
  });

  test('POST /api/v1/profile validates input', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('POST /api/v1/profile rejects missing email', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({ displayName: 'Alice' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('email'),
      ])
    );
  });

  test('POST /api/v1/profile strips XSS from displayName', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({
        displayName: '<script>alert("xss")</script>Admin',
        email: 'admin@walmart.com',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.displayName).not.toContain('<script>');
    expect(res.body.displayName).not.toContain('</script>');
  });

  test('POST /api/v1/profile strips XSS from bio', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({
        displayName: 'Bob',
        email: 'bob@walmart.com',
        bio: 'Hello <img src=x onerror=alert(1)> world',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.bio).not.toContain('onerror');
    expect(res.body.bio).not.toContain('<img');
  });

  test('POST /api/v1/profile rejects oversized bio', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({
        displayName: 'Charlie',
        email: 'charlie@walmart.com',
        bio: 'x'.repeat(501),
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('bio'),
      ])
    );
  });

  test('POST /api/v1/profile creates valid profile', async () => {
    const res = await request(app)
      .post('/api/v1/profile')
      .send({
        displayName: 'Dana',
        email: 'dana@walmart.com',
        bio: 'Backend engineer on Identity team',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.displayName).toBe('Dana');
    expect(res.body.createdAt).toBeDefined();
  });

  test('response time < 500ms', async () => {
    const start = Date.now();
    await request(app).get('/api/v1/profile');
    expect(Date.now() - start).toBeLessThan(500);
  });

  test('security headers are set', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
  });
});
