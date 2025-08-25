# Fantasy Football Backend API

Fastify-based backend API for fantasy football analysis and draft assistance.

## Features

- RESTful API endpoints for fantasy football data
- Player statistics and rankings
- Draft recommendations
- Team analysis
- Injury updates
- Schedule analysis

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

4. Start production server:
```bash
npm start
```

## API Endpoints

- `GET /api/players` - Get all players
- `GET /api/players/:position` - Get players by position
- `GET /api/rankings` - Get player rankings
- `GET /api/draft-recommendations` - Get draft suggestions
- `GET /api/injuries` - Get injury updates
- `GET /api/schedule` - Get NFL schedule

## Port Configuration

The server runs on port 5501 as specified in the requirements.

## Development

- Uses Fastify for high-performance HTTP server
- Includes CORS, Helmet, and rate limiting
- Environment-based configuration
- Hot reloading with nodemon
