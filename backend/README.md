# QwikQueue – Smart Queue Management System (Backend)

A beginner-friendly **FastAPI + Supabase** REST API backend for managing customer queues.

## Project Structure

```text
backend/
  app/
    main.py            # FastAPI app, CORS, and router registration
    config.py          # Environment variable settings (pydantic-settings)
    database.py        # Supabase client helpers
    auth.py            # Supabase JWT / JWKS verification
    dependencies.py    # get_current_admin dependency for protected routes
    routers/
      auth.py          # /api/auth (register, login, logout, me)
      services.py      # /api/services (list, create, deactivate)
      tokens.py        # /api/tokens (generate, waiting, next, status)
      dashboard.py     # /api/dashboard (stats)
  tests/
    test_api.py        # Automated FastAPI TestClient tests
  requirements.txt
  .env.example
  schema.sql           # Supabase PostgreSQL tables & indexes
  README.md
```

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the contents of `schema.sql`.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret, never expose to frontend)

## Local Setup & Run

1. **Create and activate a virtual environment** (recommended):
   ```bash
   cd backend
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables**:
   ```bash
   copy .env.example .env   # Windows
   # cp .env.example .env   # macOS/Linux
   ```
   Fill in your Supabase credentials in `.env`.

4. **Start the FastAPI server**:
   ```bash
   uvicorn app.main:app --reload
   ```

5. **Open Swagger UI**:
   Visit [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) to test all endpoints interactively.

## Running Tests

```bash
pytest
```
