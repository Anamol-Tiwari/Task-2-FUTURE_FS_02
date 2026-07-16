# Mini CRM — Client Lead Management System

A full-stack MERN lead-management app: JWT-authenticated admin login, lead CRUD with
search/filter/sort/pagination, follow-up notes, a real analytics dashboard (Recharts,
backed by MongoDB aggregation), and CSV export.

## Stack
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Recharts, react-hot-toast
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, express-validator, Helmet, express-rate-limit, Morgan

## Project structure
```
backend/    Express API (controllers, routes, models, middleware, validators)
frontend/   React app (pages, components, layouts, context, hooks, services)
```

## 1. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env`:
- `MONGO_URI` — your MongoDB Atlas connection string (or a local `mongodb://127.0.0.1:27017/mini-crm`)
- `JWT_SECRET` — any long random string
- `CLIENT_URL` — the frontend's origin (default `http://localhost:5173`)

```bash
npm run dev      # nodemon, auto-restarts on change
# or
npm start
```
Verify it's up: `curl http://localhost:5000/api/health`

## 2. Frontend setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. If your backend isn't on port 5000, set `VITE_API_URL`
in a `frontend/.env` file (see `frontend/.env.example`).

## 3. Create your first admin
Register from the UI at `/register`, or:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@example.com","password":"password123"}'
```

## What's real vs. what's stubbed
Everything in this repo is functional, working code — verified by actually running
`npm install` + booting the server + a production `vite build` before packaging.
Two "Bonus" items from the spec were intentionally left out rather than faked:

- **Excel export** — CSV export is implemented; Excel would need a library decision
  (exceljs vs. xlsx) that's easy to layer on top of the existing CSV endpoint.
- **Avatar upload** — needs a storage decision (local disk vs. S3/Cloudinary) that
  affects deployment; the `Admin`/`Lead` schemas don't currently have an image field.

Both are additive — nothing here needs to change to support them later.

## API reference
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an admin account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Restore session (used on page refresh) |
| GET | `/api/leads` | List leads — `?search=&status=&source=&priority=&page=&limit=&sortBy=&sortOrder=` |
| GET | `/api/leads/:id` | Get one lead |
| POST | `/api/leads` | Create a lead |
| PUT | `/api/leads/:id` | Update a lead (including status) |
| DELETE | `/api/leads/:id` | Delete a lead |
| POST | `/api/leads/:id/notes` | Add a follow-up note |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/leads/export/csv` | Export the current filtered list as CSV |
| GET | `/api/dashboard/stats` | Aggregated dashboard stats + chart data |

## Notes on the auth model
Passwords are hashed with bcrypt; sessions persist across refreshes via a JWT stored
in `localStorage` and validated against `/api/auth/me`. This is a pragmatic setup for
a portfolio/interview project — for a production SaaS you'd typically move to
httpOnly cookies to reduce XSS token-theft exposure.
