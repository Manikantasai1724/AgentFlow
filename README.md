# AgentFlow

AgentFlow is a workflow automation app for creating visual workflows, running their steps, and tracking execution progress. Workflows can be built on a canvas or generated from a natural-language prompt. Both the Next.js client and the Express API use strict TypeScript. MongoDB stores application data, and Redis with BullMQ provides optional background processing.

## Features

- Create, edit, and run workflows made from connected nodes.
- Generate a workflow draft from a text prompt.
- Track execution status and review execution logs.
- Connect integrations and configure workflow nodes.
- Sign in with email/password or configure Google sign-in.
- Use Redis and BullMQ for background execution; without Redis, the server runs executions directly.

## Requirements

- Node.js 20.9 or later
- npm
- MongoDB (a local or hosted instance)
- Redis is optional; it is used for BullMQ background jobs.

## Local development

Install dependencies in both applications:

```powershell
cd server
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `server/.env` with your local MongoDB connection and secure secrets. The example uses local MongoDB and Redis. Redis can be omitted for local development; executions will run directly in the backend process instead of being placed in a BullMQ queue.

Google sign-in is optional. To enable it, configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `server/.env`, and register the exact redirect URI in your Google OAuth client:

```text
http://localhost:5000/api/auth/google/callback
```

Start the backend:

```powershell
npm run dev
```

In a second terminal, install and start the frontend:

```powershell
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The frontend defaults to the API at `http://localhost:5000/api`; set `NEXT_PUBLIC_API_URL` if your backend uses a different address.

## Configuration

The backend loads its environment from `server/.env`. Start with [server/.env.example](server/.env.example). Important settings include:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign application sessions |
| `CREDENTIAL_ENCRYPTION_KEY` | Key used to encrypt integration credentials |
| `CLIENT_URL` | Frontend origin, usually `http://localhost:3000` locally |
| `REDIS_URL` | Optional Redis connection string for BullMQ |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in credentials |
| `OPENROUTER_API_KEY`, `GEMINI_API_KEY` | Optional AI workflow-generation providers |

Use real, private values for secrets. Do not commit `.env` files or share their contents.

## Type checks, tests and builds

From the repository root, check the server source and tests, run the test suites, and compile the API.

```powershell
cd server
npm run typecheck
npm test
npm run build
```

The tests use temporary MongoDB instances and a simulated Google sign-in. The first run may download the MongoDB binary.

In another terminal at the repository root, generate Next.js route types, check the client, run ESLint, and build the frontend.

```powershell
cd client
npm run typecheck
npm run lint
npm run build
```

## Running a build

- In `server`, `npm start` compiles TypeScript and runs `dist/index.js`. For deployments that omit development dependencies, compile with `npm run build` before packaging and run `node dist/index.js` directly.
- In `client`, run `npm start` after `npm run build`.

Both development and compiled API processes load `server/.env`.
