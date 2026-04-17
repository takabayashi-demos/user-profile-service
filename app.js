const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const app = express();

app.use(helmet());
app.use(express.json());

const profileCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many profile creation requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});

const profiles = [];
let idCounter = 0;

const EMAIL_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MAX_STRING_LENGTH = 500;

function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str
    .trim()
    .replace(/[<>"'&]/g, (char) => {
      const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' };
      return entities[char];
    })
    .slice(0, MAX_STRING_LENGTH);
}

function isValidEmail(email) {
  return EMAIL_REGEX.test(email) && email.length <= 254;
}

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

app.post('/api/v1/profile', profileCreateLimiter, (req, res) => {
  try {
    const { userId, email, preferences } = req.body || {};

    if (!userId || !email) {
      return res.status(400).json({ error: 'Missing required fields: userId, email' });
    }

    if (typeof userId !== 'string' || typeof email !== 'string') {
      return res.status(400).json({ error: 'Fields "userId" and "email" must be strings' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    if (userId.length > MAX_STRING_LENGTH) {
      return res.status(400).json({ error: 'userId exceeds maximum length' });
    }

    const sanitizedUserId = sanitizeString(userId);
    const sanitizedEmail = sanitizeString(email);

    const profile = {
      id: `profile-${++idCounter}`,
      userId: sanitizedUserId,
      email: sanitizedEmail,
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
