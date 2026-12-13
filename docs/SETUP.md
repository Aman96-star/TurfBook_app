# TurfConnect – Local setup

## Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

## Server
```bash
cd server
cp .env.example .env      # edit values
npm install
npm run dev               # http://localhost:5000/api/health
```

## Client
```bash
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Architecture
Monolithic MERN app: one repository, `client/` (React) and `server/` (Express),
with the backend split into modules under `server/src/modules/<name>/`
(model, controller, routes per module) sharing one MongoDB database.
