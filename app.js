/**
 * User Profile Service - Walmart Platform
 * Customer profile and preferences management.
 *
 * INTENTIONAL ISSUES (for demo):
 * - SQL injection vulnerability in user lookup
 * - No authentication on profile endpoints
 * - PII data returned without masking
 * - Hardcoded JWT secret
 */
const express = require('express');
const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());

// ❌ VULNERABILITY: Hardcoded JWT secret
const JWT_SECRET = 'walmart-super-secret-jwt-key-2024-do-not-share';

// In-memory user store
const users = {
  'USR-001': { id: 'USR-001', name: 'John Smith', email: 'john.smith@walmart.com', ssn: '123-45-6789', phone: '+1-555-0101', tier: 'Gold', points: 15000, address: '123 Main St, Bentonville, AR' },
  'USR-002': { id: 'USR-002', name: 'Jane Doe', email: 'jane.doe@gmail.com', ssn: '987-65-4321', phone: '+1-555-0102', tier: 'Silver', points: 8500, address: '456 Oak Ave, Dallas, TX' },
  'USR-003': { id: 'USR-003', name: 'Bob Wilson', email: 'bob.w@outlook.com', ssn: '456-78-9012', phone: '+1-555-0103', tier: 'Bronze', points: 2200, address: '789 Pine Rd, Seattle, WA' },
  'USR-004': { id: 'USR-004', name: 'Alice Chen', email: 'alice.c@yahoo.com', ssn: '321-54-9876', phone: '+1-555-0104', tier: 'Gold', points: 22000, address: '321 Elm St, San Jose, CA' },
};

app.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'user-profile-service', version: '1.4.2' });
});

app.get('/ready', (req, res) => {
  res.json({ status: 'READY' });
});

// ❌ VULNERABILITY: Returns full PII including SSN without masking
app.get('/api/v1/users/:id', (req, res) => {
  const user = users[req.params.id];
  if (!user) return res.status(404).json({ error: 'User not found' });

  // ❌ VULNERABILITY: No authentication check
  res.json(user);
});

// ❌ VULNERABILITY: SQL injection simulation
app.get('/api/v1/users/search', (req, res) => {
  const { email } = req.query;
  // In a real app this would be:
  // db.query(`SELECT * FROM users WHERE email = '${email}'`)  ← SQL injection!
  console.log(`[QUERY] SELECT * FROM users WHERE email = '${email}'`);

  const found = Object.values(users).filter(u => u.email === email);
  res.json({ users: found, query: email });
});

app.get('/api/v1/users', (req, res) => {
  // ❌ VULNERABILITY: Returns all user data including PII
  const limit = parseInt(req.query.limit) || 50;
  const userList = Object.values(users).slice(0, limit);
  res.json({ users: userList, total: Object.keys(users).length });
});

app.put('/api/v1/users/:id', (req, res) => {
  const user = users[req.params.id];
  if (!user) return res.status(404).json({ error: 'User not found' });

  // ❌ BUG: No validation on update fields - can overwrite anything
  Object.assign(user, req.body);
  res.json(user);
});

// ❌ VULNERABILITY: Admin endpoint with no auth
app.get('/api/v1/admin/users/export', (req, res) => {
  res.json({
    export_date: new Date().toISOString(),
    total_users: Object.keys(users).length,
    users: Object.values(users),
  });
});

app.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`# HELP user_profiles_total Total user profiles
# TYPE user_profiles_total gauge
user_profiles_total ${Object.keys(users).length}
# HELP user_service_up Service health
# TYPE user_service_up gauge
user_service_up 1
`);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`user-profile-service listening on port ${PORT}`);
});
// PII masking middleware
// Account merge handler
// Parameterized queries
// 2FA setup and verify
// Audit trail logging
// Redis cache layer
// Data deletion handler
// Optimistic locking


# --- security: remove hardcoded credentials ---
/**
 * Tests for auth in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');


# --- perf: reduce auth latency by 38% ---
/**
 * Tests for preferences in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Preferences API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/preferences returns list', async () => {
    const res = await request(app).get('/api/v1/preferences');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.preferencess || res.body.items)).toBeTruthy();
  });



# --- security: fix permission escalation vulnerability ---
/**
 * Tests for auth in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Auth API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

