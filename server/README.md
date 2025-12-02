# Express.js API with Advanced Caching, Rate Limiting, and Security

A high-performance Express.js API server built with TypeScript, featuring advanced caching strategies, rate limiting, comprehensive security measures, and asynchronous request processing.

## Features

**Core Features:**
- LRU Cache with TTL (60s expiration, 100 entry max)
- Dual-layer rate limiting (10 req/min, 5 req/10s burst)
- Request deduplication for concurrent requests
- Response time tracking and monitoring
- Input validation and sanitization
- Structured request logging

**Security:**
- Helmet.js security headers
- CORS configuration
- Request size limiting (10MB max)
- Input sanitization
- Response compression

## Architecture

```
server/
├── index.ts                 # Server entry point
├── src/
│   ├── app.ts              # Express app configuration
│   ├── controllers/        # Request/response handlers
│   ├── services/           # Business logic layer
│   ├── utils/              # Cache, queue, response tracker
│   ├── routes/             # Route definitions with validation
│   ├── middleware/         # Security, validation, logging, error handling
│   ├── types/              # TypeScript type definitions
│   └── config/             # Configuration files
```

## Setup

**Prerequisites:** Node.js v18+, pnpm (or npm)

```bash
cd server
pnpm install  # or: npm install
pnpm dev      # or: npm run dev (starts on port 3000)
```

**Available Scripts:**
- `pnpm dev` / `npm run dev` - Development server
- `pnpm build` / `npm run build` - Compile TypeScript
- `pnpm start` / `npm run start` - Production server
- `pnpm watch` / `npm run watch` - Development with file watching

**Environment Variables (optional):**
```bash
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*
TRUST_PROXY=false
```

## API Endpoints

**Base URL:** `http://localhost:3000`

### GET `/users`
Get all users. Cached for 60 seconds with request deduplication.

### GET `/users/:id`
Get user by ID. Returns cached data if available.
- **400**: Invalid user ID format
- **404**: User not found

### POST `/users`
Create a new user.
- **Body:** `{ "name": "John Doe", "email": "john@example.com" }`
- **Validation:** name (1-100 chars, letters/spaces), email (valid format)

### DELETE `/cache`
Clear entire cache and reset statistics.

### GET `/cache/status`
Get cache statistics (hits, misses, size, average response time).

### GET `/health`
Health check endpoint (excluded from rate limiting).

## Caching Strategy

**LRU Cache:**
- TTL: 60 seconds
- Max size: 100 entries
- Automatic cleanup every 10 seconds
- Tracks hits, misses, and response times

**Behavior:**
- **Cache Hit**: Returns immediately (<10ms)
- **Cache Miss**: Simulates 200ms database call, caches result
- **Concurrent Requests**: Deduplicated - multiple requests for same ID share one Promise

**Invalidation:**
- Automatic: TTL expiration (60s)
- Manual: `DELETE /cache`
- On Create: New users auto-cached

## Rate Limiting

Dual-layer rate limiting:
- **Base**: 10 requests/minute per IP
- **Burst**: 5 requests/10 seconds per IP

Returns **429 Too Many Requests** when exceeded. Health endpoint excluded.

## Configuration

Configuration files in `src/config/`:
- `cache.config.ts` - Cache settings (TTL, size, cleanup)
- `rate-limit.config.ts` - Rate limit thresholds
- `security.config.ts` - CORS, Helmet, body limits
- `app.config.ts` - Server port, environment
- `mock-data.config.ts` - Initial mock data

## Testing

```bash
# Get all users
curl http://localhost:3000/users

# Test cache (first ~200ms, second <10ms)
curl http://localhost:3000/users/1

# Test rate limiting (6th request fails)
for i in {1..6}; do curl http://localhost:3000/users/1; done

# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "New User", "email": "new@example.com"}'

# Cache status
curl http://localhost:3000/cache/status
```

## Error Handling

All errors return standardized format:
```json
{
  "success": false,
  "error": "Error Type",
  "message": "Human-readable message",
  "errors": [] // Only for validation errors
}
```

**Status Codes:**
- **400**: Invalid input/validation errors
- **404**: Resource not found
- **413**: Payload too large
- **429**: Rate limit exceeded
- **500**: Internal server error

---
**This project is created for evaluation purposes only.**
