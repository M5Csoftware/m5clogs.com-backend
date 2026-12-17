# m5clogs.com backend

Node.js backend using Express and MongoDB/Mongoose.

## Structure

```text
src/
  app.js                 Express app and middleware
  server.js              Process entry point and graceful shutdown
  config/                Environment and database configuration
  controllers/           HTTP request handlers
  middleware/            Error handling and request middleware
  models/                Mongoose schemas and models
  routes/                API route definitions
  services/              Business logic
  utils/                 Shared helpers
tests/                   Node test runner tests
```

## Requirements

- Node.js 20.19 or newer
- MongoDB 6 or newer (local or hosted)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Update `MONGODB_URI` in `.env` and start the server:

   ```bash
   npm run dev
   ```

The API is available at `http://localhost:3001/api`.

## Commands

- `npm run dev` - start with Node.js watch mode
- `npm start` - start in production mode
- `npm test` - run tests
- `npm run lint` - run ESLint

## Health check

`GET /api/health` reports database connectivity. It returns `200` when MongoDB is
connected and `503` when it is not.
