const express = require('express');
const app = express();

app.use(express.json());

const CONFIG = {
  DEFAULT_LIMIT: 50,
  MAX_LIMIT: 200,
  PORT: process.env.PORT || 8080
};

const profiles = [];
let idCounter = 0;

function validateProfileInput(body) {
  const { userId, email, preferences } = body || {};
  
  if (!userId || !email) {
    return { valid: false, error: 'Missing required fields: userId, email' };
  }
  
  if (typeof userId !== 'string' || typeof email !== 'string') {
    return { valid: false, error: 'Fields "userId" and "email" must be strings' };
  }
  
  return { 
    valid: true, 
    data: { userId, email, preferences: preferences || {} }
  };
}

app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/api/v1/profile', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || CONFIG.DEFAULT_LIMIT, CONFIG.MAX_LIMIT);
  res.json({
    profiles: profiles.slice(-limit),
    total: profiles.length
  });
});

app.post('/api/v1/profile', (req, res) => {
  try {
    const validation = validateProfileInput(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const profile = {
      id: `profile-${++idCounter}`,
      ...validation.data,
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

if (require.main === module) {
  app.listen(CONFIG.PORT, '0.0.0.0', () => {
    console.log(`user-profile-service listening on port ${CONFIG.PORT}`);
  });
}

module.exports = app;
