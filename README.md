# Inventory Management System

A full-stack inventory management platform with separate `frontend` and `backend` applications.

## Tech Stack

- Frontend: React + Vite + React Router + Axios + Recharts
- Backend: Node.js + Express + MongoDB + Mongoose + JWT auth

## Project Structure

- `frontend/` - web app UI (dashboard, products, inventory logs, auth)
- `backend/` - REST API (auth, products, inventory, analytics)

## Setup

## 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env` using the existing file or copy from `.env.example`:

```env
PORT=5050
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

Run backend:

```bash
npm run dev
```

Optional: load demo data (recommended before first login):

```bash
npm run seed
```

## 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_API_URL=http://localhost:5050/api
```

Run frontend:

```bash
npm run dev
```

If port 5173 is already occupied, Vite may run on 5174. Backend CORS is configured for both.

## Default API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/inventory/logs`
- `POST /api/inventory/adjust`
- `GET /api/dashboard/summary`

## Notes

- You already provided a MongoDB Atlas connection string, and it has been placed in `backend/.env`.
- For security, rotate that password if this repository is shared.
- Demo admin credential created by seeder: `admin@atlasinventory.com` / `Admin@123`
