# BookLoop 📚

A community-driven platform where readers buy, sell, rent, or exchange books with one another.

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
npm run dev
```

Visit http://localhost:5000/health — you should see `{"status":"ok",...}`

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
- Browsing/searching/filtering listings with infinite scroll
- Wishlist (optimistic add/remove)
- Real-time chat between users about a listing
- Notifications (real-time via Socket.io)
- Dashboard, profile editing, dark mode

## What needs real credentials to work

- **Avatar uploads** — requires a Cloudinary account. Fill in `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in the backend `.env`.
- **Book cover images** — the "Create Listing" form currently accepts a direct image URL rather than a file upload widget. You can paste any publicly hosted image URL (e.g. from Cloudinary, Imgur, or elsewhere) to test it end to end. Wiring up a full drag-and-drop Cloudinary uploader widget is a natural next step if you want to extend this.

## Common Issues

- **Backend crashes on startup** — almost always means `MONGO_URI` isn't reachable. Double check your connection string, and if using Atlas, make sure your IP is allow-listed (or allow `0.0.0.0/0` for local development).
- **CORS errors in the browser console** — make sure `CLIENT_URL` in the backend `.env` matches the URL your frontend is actually running on (default `http://localhost:5173`).
- **401 errors immediately after login** — check that both `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are set and the backend restarted after editing `.env`.

## What I'd Build Next

- Payment integration (Stripe) for direct book sales
- Email notifications
- Cloudinary drag-and-drop upload widget (currently URL-paste only)
- Admin moderation dashboard
- Reviews/ratings for completed exchanges
