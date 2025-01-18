/**
 * Validator handler for user-profile-service.
 * Manages data portability operations.
 */
const { EventEmitter } = require('events');

class ValidatorHandler extends EventEmitter {
  constructor(options = {}) {
    super();
    this.config = {
      timeout: options.timeout || 5000,
      maxRetries: options.maxRetries || 3,
      batchSize: options.batchSize || 100,
    };
    this.cache = new Map();
    this.metrics = { requests: 0, errors: 0, totalLatency: 0 };
  }

  async process(data) {
    const start = Date.now();
    this.metrics.requests++;

    try {
      this._validate(data);
      const result = await this._execute(data);
      this.emit('validator:success', result);
      return { status: 'ok', data: result };
    } catch (error) {
      this.metrics.errors++;
      this.emit('validator:error', error);
      throw error;
    } finally {
      this.metrics.totalLatency += Date.now() - start;
    }
  }

  _validate(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid validator data: expected object');
    }
  }

  async _execute(data) {
    // Check cache first
    const cacheKey = JSON.stringify(data);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const result = { processed: true, component: 'validator', timestamp: new Date().toISOString() };
    this.cache.set(cacheKey, result);

    // Evict old cache entries
    if (this.cache.size > 10000) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    return result;
  }

  getStats() {
    return {
      ...this.metrics,
      avgLatencyMs: this.metrics.requests > 0
        ? (this.metrics.totalLatency / this.metrics.requests).toFixed(2)
        : 0,
      errorRate: this.metrics.requests > 0
        ? (this.metrics.errors / this.metrics.requests).toFixed(4)
        : 0,
      cacheSize: this.cache.size,
    };
  }
}

module.exports = { ValidatorHandler };


# --- fix: memory leak in profile ---
/**
 * Tests for preferences in user-profile-service.
 */
const request = require('supertest');
const app = require('../app');

describe('Preferences API', () => {
  test('GET /health returns UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('GET /api/v1/preferences returns list', async () => {
