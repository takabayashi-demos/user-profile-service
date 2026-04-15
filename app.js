const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const validator = require('validator');

const app = express();

// Security headers
app.use(helmet());

// Parse JSON bodies with size limit
app.use(express.json({ limit: '10kb' }));

// Rate limit profile creation
const profileWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

// In-memory store (placeholder for upstream data layer)
const profiles = [];

/**
 * Sanitize a plain-text string field:
 * - strip HTML/script tags
 * - trim whitespace
 * - collapse internal whitespace runs
 */
function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  let clean = validator.stripLow(value, false);
  clean = validator.escape(clean);
  return clean.trim();
}

function validateProfilePayload(body) {
  const errors = [];

  if (!body.displayName || typeof body.displayName !== 'string') {
    errors.push('displayName is required and must be a string');
  } else if (body.displayName.trim().length < 1 || body.displayName.trim().length > 100) {
    errors.push('displayName must be between 1 and 100 characters');
  }

  if (!body.email || !validator.isEmail(String(body.email))) {
    errors.push('A valid email address is required');
  }

  if (body.bio !== undefined && typeof body.bio !== 'string') {
    errors.push('bio must be a string');
  } else if (body.bio && body.bio.length > 500) {
    errors.push('bio must not exceed 500 characters');
  }

  return errors;
}

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'UP' });
});

// List profiles
app.get('/api/v1/profile', (_req, res) => {
  res.json({ profiles });
});

// Create profile
app.post('/api/v1/profile', profileWriteLimiter, (req, res) => {
  const errors = validateProfilePayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const profile = {
    id: profiles.length + 1,
    displayName: sanitizeText(req.body.displayName),
    email: validator.normalizeEmail(req.body.email) || req.body.email,
    bio: req.body.bio ? sanitizeText(req.body.bio) : '',
    createdAt: new Date().toISOString(),
  };

  profiles.push(profile);
  res.status(201).json(profile);
});

module.exports = app;
