const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const validator = require('validator');
const app = express();

// Security headers
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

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

    // Sanitize inputs
    const sanitizedUserId = validator.trim(userId);
    const sanitizedEmail = validator.trim(email);

    // Validate email format
    if (!validator.isEmail(sanitizedEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate input lengths
    if (sanitizedUserId.length === 0 || sanitizedUserId.length > 100) {
      return res.status(400).json({ error: 'userId must be between 1 and 100 characters' });
    }

    if (sanitizedEmail.length > 255) {
      return res.status(400).json({ error: 'email must not exceed 255 characters' });
    }

    // Validate preferences object
    if (preferences && typeof preferences !== 'object') {
      return res.status(400).json({ error: 'preferences must be an object' });
    }

    const profile = {
      id: `profile-${++idCounter}`,
      userId: sanitizedUserId,
      email: validator.normalizeEmail(sanitizedEmail),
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
