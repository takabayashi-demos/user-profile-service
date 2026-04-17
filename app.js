const express = require('express');
const crypto = require('crypto');
const app = express();

app.use(express.json());

const CONFIG = {
  DEFAULT_LIMIT: 50,
  MAX_LIMIT: 200,
  PORT: process.env.PORT || 8080
};

const profiles = [];
let idCounter = 0;

function log(level, message, context = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    service: 'user-profile-service',
    message,
    ...context
  };
  console.log(JSON.stringify(entry));
}

function requestLogger(req, res, next) {
  req.requestId = crypto.randomBytes(8).toString('hex');
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    log('info', 'Request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: duration
    });
  });
  
  next();
}

app.use(requestLogger);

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
  
  log('debug', 'Fetching profiles', {
    requestId: req.requestId,
    limit,
    totalProfiles: profiles.length
  });
  
  res.json({
    profiles: profiles.slice(-limit),
    total: profiles.length
  });
});

app.post('/api/v1/profile', (req, res) => {
  try {
    const validation = validateProfileInput(req.body);
    
    if (!validation.valid) {
      log('warn', 'Profile validation failed', {
        requestId: req.requestId,
        error: validation.error
      });
      return res.status(400).json({ error: validation.error });
    }

    const profile = {
      id: `profile-${++idCounter}`,
      ...validation.data,
      createdAt: new Date().toISOString()
    };

    profiles.push(profile);
    
    log('info', 'Profile created', {
      requestId: req.requestId,
      profileId: profile.id,
      userId: profile.userId
    });
    
    res.status(201).json(profile);
  } catch (err) {
    log('error', 'Profile creation error', {
      requestId: req.requestId,
      error: err.message,
      stack: err.stack
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.use((err, req, res, next) => {
  log('error', 'Unhandled error', {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack
  });
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(CONFIG.PORT, '0.0.0.0', () => {
    log('info', `user-profile-service started`, { port: CONFIG.PORT });
  });
}

module.exports = app;
