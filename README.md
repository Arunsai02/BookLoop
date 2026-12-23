# BookLoop 📚

A community-driven platform where readers buy, sell, or exchange books with one another.

## Live Demo
👉 <a href="https://book-loop-seven.vercel.app" target="_blank" rel="noopener noreferrer"><strong>https://book-loop-seven.vercel.app</strong></a>

**Demo account:** `demo@bookloop.test` / `Password123`

> **Deployment:** Frontend on Vercel, backend on Render, database on MongoDB Atlas. The free backend may take ~50s to wake up.


## Tech Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Query, React Hook Form + Zod, Socket.io Client, React Router
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT auth, Socket.io, Zod validation

## Project Structure

```
bookloop/
├── bookloop-backend/    # Express API server
└── bookloop-frontend/   # React app
```

## Getting Started

### 1. Backend

```bash
cd bookloop-backend
npm install
cp .env.example .env
```

Edit `.env` — you need, at minimum:
- `MONGO_URI` — a MongoDB connection string. Easiest option: create a free cluster at https://www.mongodb.com/cloud/atlas, or run MongoDB locally and use `mongodb://localhost:27017/bookloop`
- `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` — any long random strings (e.g. run `openssl rand -hex 32` twice)

Then:
```bash
npm run seed
npm run dev
```

Visit http://localhost:5000/health/live for liveness and http://localhost:5000/health for readiness (the latter includes MongoDB connectivity).

### 2. Frontend

In a **new terminal**:
```bash
cd bookloop-frontend
npm install
cp .env.example .env
npm run dev
```

Visit the URL Vite prints (usually http://localhost:5173)

## What works out of the box

- Registering and logging in (JWT + refresh token flow)
- Creating, editing, and deleting book listings
- Browsing/searching/filtering listings with page-based navigation
- Direct JPEG, PNG, and WEBP cover uploads (5 MB maximum); local files are served by the backend, or Cloudinary is used when configured
- Wishlist and saved searches, with in-app alerts for listing interests and new matches
- Real-time chat between users about a listing
- Transaction requests, seller acceptance, mutual completion confirmation, and private fulfillment details
- Post-completion buyer/seller reviews and public profile rating/completed-transaction summaries
- Notifications (real-time via Socket.io), dashboard, profile editing, and dark mode

## Configuration

The backend validates required environment values, URL formats, the port range, and Cloudinary credential completeness during startup. Cover uploads use local storage by default. Set all three Cloudinary values to use Cloudinary instead; avatar uploads require Cloudinary credentials.

For production, use strong, unique token secrets (at least 32 characters) and configure Cloudinary or persistent storage for uploaded covers.

## Tests

```bash
cd bookloop-frontend
npm test
npm run build

cd ../bookloop-backend
npm test
npm run test:api
```

Backend API tests start an isolated HTTP listener and cover health/readiness, upload authentication, and image validation without modifying application data.

## Common Issues

- **Backend crashes on startup** — check the environment validation message, then verify `MONGO_URI` is reachable. For Atlas, allow-list only the IP addresses that need access.
- **CORS errors in the browser console** — make sure `CLIENT_URL` in the backend `.env` matches the URL your frontend is actually running on (default `http://localhost:5173`).
- **401 errors immediately after login** — check that both `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are set and the backend restarted after editing `.env`.

## What I'd Build Next

- Payment integration (Stripe) for direct book sales
- Email notifications
- Admin moderation dashboard

