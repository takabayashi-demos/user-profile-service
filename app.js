const express = require('express');
const { HTTP_STATUS } = require('./src/constants');
const { validateProfile } = require('./src/validation');

const app = express();
app.use(express.json());

function log(level, msg, meta = {}) {
  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    service: 'user-profile-service',
    msg,
    ...meta,
  });
  if (level === 'error') {
    console.error(entry);
  } else {
    console.log(entry);
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/api/v1/profile', (_req, res) => {
  log('info', 'fetching profiles');
  try {
    const profiles = [
      { id: 1, name: 'John Doe', email: 'john@walmart.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@walmart.com' },
    ];
    res.status(HTTP_STATUS.OK).json({ profiles, count: profiles.length });
  } catch (err) {
    log('error', 'failed to fetch profiles', { error: err.message });
    res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: 'Internal server error' });
  }
});

app.post('/api/v1/profile', (req, res) => {
  log('info', 'creating profile');

  const errors = validateProfile(req.body);
  if (errors.length > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors });
  }

  try {
    const { name, email } = req.body;
    const profile = {
      id: Date.now(),
      name,
      email,
      createdAt: new Date().toISOString(),
    };
    log('info', 'profile created', { profileId: profile.id });
    res.status(HTTP_STATUS.CREATED).json(profile);
  } catch (err) {
    log('error', 'failed to create profile', { error: err.message });
    res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: 'Internal server error' });
  }
});

module.exports = app;
