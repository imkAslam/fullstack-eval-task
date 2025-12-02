# Fullstack Task

A fullstack application consisting of a React frontend for venue seat selection and an Express.js API server with advanced caching and rate limiting.

## Project Structure

- **`frontend/`** - React + TypeScript venue map application
  - Interactive seat selection with keyboard and mouse support
  - Real-time seat status updates via WebSocket simulation
  - Responsive design with dark mode support
  - Performance optimized for 15,000+ seats

- **`server/`** - Express.js API server
  - LRU cache with TTL (60s expiration)
  - Dual-layer rate limiting (10 req/min, 5 req/10s burst)
  - Request deduplication and response time tracking
  - Comprehensive security middleware

## Quick Start

### Frontend
```bash
cd frontend
pnpm install
pnpm dev          # Starts at http://localhost:5173
```

### Server
```bash
cd server
pnpm install
pnpm dev          # Starts at http://localhost:3000
```

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Vitest for testing

**Server:**
- Express.js + TypeScript
- LRU Cache implementation
- Rate limiting with express-rate-limit
- Security with Helmet.js

## Features

- **Frontend:** Seat selection, accessibility support, localStorage persistence, pinch-zoom, dark mode
- **Server:** Caching, rate limiting, request deduplication, input validation, structured logging

For detailed documentation, see the README files in each subdirectory.

