const express = require('express');
const app = express();

app.use(express.json());

// In-memory storage
let profiles = [
  { id: 1, name: 'John Doe', email: 'john@example.com', preferences: {} }
];

app.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'user-profile-service' });
});

app.get('/api/v1/profile', (req, res) => {
  res.json({ profiles });
});

app.post('/api/v1/profile', (req, res) => {
  const { name, email, preferences } = req.body;
  
  // Validate required fields
  if (!email || !name) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      message: 'Both name and email are required fields' 
    });
  }
  
  // Validate email format
  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ 
      error: 'Validation failed',
      message: 'Invalid email format' 
    });
  }
  
  const normalizedEmail = email.toLowerCase().trim();
  
  // Check for duplicate email
  if (profiles.some(p => p.email === normalizedEmail)) {
    return res.status(409).json({
      error: 'Conflict',
      message: 'Profile with this email already exists'
    });
  }
  
  const profile = {
    id: profiles.length + 1,
    name: name.trim(),
    email: normalizedEmail,
    preferences: preferences || {},
    createdAt: new Date().toISOString()
  };
  
  profiles.push(profile);
  res.status(201).json(profile);
});

app.get('/api/v1/profile/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const profile = profiles.find(p => p.id === id);
  
  if (!profile) {
    return res.status(404).json({ 
      error: 'Not found',
      message: 'Profile not found' 
    });
  }
  
  res.json(profile);
});

module.exports = app;