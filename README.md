# QwikQueue – Smart Queue Management System

Live Demo: https://qwikqueue.vercel.app/

Screenshots:
<img width="1916" height="862" alt="image" src="https://github.com/user-attachments/assets/4f7bab83-c23e-41c3-9f5f-8ef651fee51d" />
<img width="1902" height="877" alt="image" src="https://github.com/user-attachments/assets/9f76ade7-5072-4c41-b2cb-297070451fe0" />
<img width="1901" height="865" alt="image" src="https://github.com/user-attachments/assets/87aa3daf-98f4-4e41-9b76-52605dfef140" />





A full-stack queue management system built with **FastAPI**, **Supabase (PostgreSQL + Auth)**, and **React (Vite)**.

## Features

- **Customer Portal**: Book a service/appointment and receive an auto-generated queue token (`Q-001`, `Q-002`, ...) without creating an account, plus live token status lookup.
- **Admin Dashboard**: Secure Supabase JWT/JWKS authentication, real-time queue stats (Total Today, Waiting, Currently Serving, Completed), call next token, mark completed/skipped, and manage services.

## Project Structure

```text
qwickqueue/
  backend/          # FastAPI REST API + Supabase integration
  frontend/         # React + Vite web app
  README.md
  prompt.md         # Prompts used to build this project (3 parts)
```

## Quick Start

### 1. Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
copy .env.example .env      # Fill in Supabase credentials
uvicorn app.main:app --reload
```
Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App URL: `http://localhost:3000`
