const express = require('express');
const app = express();

app.use(express.json());

const profiles = [];
let idCounter = 0;

app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/api/v1/profile', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  res.json({
    profiles: profiles.slice(-limit),
    total: profiles.length
  });
});

app.post('/api/v1/profile', (req, res) => {
  try {
    const { userId, email, preferences } = req.body || {};

    if (!userId || !email) {
      return res.status(400).json({ error: 'Missing required fields: userId, email' });
    }

    if (typeof userId !== 'string' || typeof email !== 'string') {
      return res.status(400).json({ error: 'Fields "userId" and "email" must be strings' });
    }

    const existingByUserId = profiles.find(p => p.userId === userId);
    if (existingByUserId) {
      return res.status(409).json({ error: 'Profile with this userId already exists' });
    }

    const existingByEmail = profiles.find(p => p.email === email);
    if (existingByEmail) {
      return res.status(409).json({ error: 'Profile with this email already exists' });
    }

    const profile = {
      id: `profile-${++idCounter}`,
      userId,
      email,
      preferences: preferences || {},
      createdAt: new Date().toISOString()
    };

    profiles.push(profile);
    res.status(201).json(profile);
  } catch (err) {
    console.error('Profile creation error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 8080;

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`user-profile-service listening on port ${PORT}`);
  });
}

module.exports = app;
