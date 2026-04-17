const express = require('express');
const app = express();

app.use(express.json());

const profiles = [];
let idCounter = 0;

// Structured logger
const logger = {
  info: (message, meta = {}) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  },
  error: (message, meta = {}) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  }
};

// Health check handler
const healthCheck = (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
};

// Get profiles handler
const getProfiles = (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  logger.info('Fetching profiles', { limit, total: profiles.length });
  res.json({
    profiles: profiles.slice(-limit),
    total: profiles.length
  });
};

// Create profile handler
const createProfile = (req, res) => {
  try {
    const { userId, email, preferences } = req.body || {};

    if (!userId || !email) {
      logger.error('Profile creation failed: missing fields', { userId, email: !!email });
      return res.status(400).json({ error: 'Missing required fields: userId, email' });
    }

    if (typeof userId !== 'string' || typeof email !== 'string') {
      logger.error('Profile creation failed: invalid field types', { userId: typeof userId, email: typeof email });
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
    logger.info('Profile created', { profileId: profile.id, userId });
    res.status(201).json(profile);
  } catch (err) {
    logger.error('Profile creation error', { error: err.message, stack: err.stack });
    res.status(500).json({ error: 'Internal server error' });
  }
};

app.get('/health', healthCheck);
app.get('/api/v1/profile', getProfiles);
app.post('/api/v1/profile', createProfile);

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 8080;

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    logger.info('Service started', { port: PORT, service: 'user-profile-service' });
  });
}

module.exports = app;
