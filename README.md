# user-profile-service

Customer profile and preferences service

## Tech Stack
- **Language**: javascript
- **Team**: customer
- **Platform**: Walmart Global K8s

## Quick Start
```bash
docker build -t user-profile-service:latest .
docker run -p 8080:8080 user-profile-service:latest
curl http://localhost:8080/health
```

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Health check |
| GET | /ready | Readiness probe |
| GET | /metrics | Prometheus metrics |
# PR 2 - 2026-04-15T18:48:18
