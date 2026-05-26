# HomeDecor Full Stack Website

A full-stack Next.js and Node.js storefront for décor sales, class session booking, event management, and analytics dashboard.

## Structure

- `client/` — Next.js front-end application
- `server/` — Express backend with MongoDB via Mongoose

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp server/.env.example server/.env
   ```
3. Update `server/.env` with your MongoDB connection string.
4. Start development servers:
   ```bash
   npm run dev
   ```

## Local URLs

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`

## Admin

Use the default admin credentials in `server/.env.example` to log in and view analytics.
