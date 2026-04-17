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

app.get('/api/v1/profile/:userId', (req, res) => {
  const { userId } = req.params;
  
  const profile = profiles.find(p => p.userId === userId);
  
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  
  res.json(profile);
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
