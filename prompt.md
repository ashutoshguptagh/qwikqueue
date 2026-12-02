# QwikQueue – Build Prompts (3 Parts)

## Part 1: Backend (FastAPI + Supabase)

Build the backend for **QwikQueue – Smart Queue Management System** using **Python FastAPI**, **Supabase PostgreSQL**, **Supabase Authentication**, **JWT/JWKS verification**, and the **Python Supabase SDK**.

- **Authentication (`/api/auth`)**: Admin registration, login, logout, and `/me` profile endpoint using Supabase Auth. Protect all admin-only routes with Bearer JWT verification and never expose the service role key.
- **Services (`/api/services`)**: Publicly list active services; allow authenticated admins to create and deactivate services.
- **Queue Tokens (`/api/tokens`)**: Public token generation (no account required) with unique sequential token numbers per organization and date, public token status lookup, and admin-only endpoints to list waiting tokens, call the next token, and mark tokens `completed` or `skipped`.
- **Dashboard (`/api/dashboard`)**: Admin-only stats for total tokens today, waiting tokens, currently serving token, and completed tokens.
- **Database**: Provide `schema.sql` for `admin_profiles`, `services`, and `queue_tokens` with constraints and indexes, plus `README.md` and `.env.example`.

---

## Part 2: Frontend (React + Vite)

Build the client-side web application in **React.js (Vite)** connected to the FastAPI backend:

- **Customer Portal**: Load active services, let customers enter their name and book/generate a queue token without logging in, display the generated token number, and allow checking token status by token number.
- **Admin Portal**: Login and Register tabs, dashboard statistics cards, queue controls (Call Next Token, Complete, Skip), waiting queue list, and service management (add/remove services).
- **CORS & API**: Configure `VITE_API_BASE_URL` in `.env.example` and enable CORS in FastAPI for local development and production.

---

## Part 3: Production & Deployment

Make **QwikQueue** production-ready and deploy it for free:

- Add a root `.gitignore` excluding `.env`, `.venv/`, `node_modules/`, `dist/`, and `__pycache__/`.
- Verify the React production build (`npm run build`) and backend tests (`pytest`).
- Deploy **Supabase** (DB & Auth), **Render** (FastAPI backend), and **Vercel** (React frontend) using their free tiers.
