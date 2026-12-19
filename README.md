# PortfolioHub

PortfolioHub is a React and FastAPI starter for creating and managing personal portfolios. The current application supports account registration and login, authenticated portfolio CRUD, and a marketing site. Public portfolio rendering, account settings, content editing, password recovery, uploads, and the full template builder are not implemented yet.

## Project layout

```text
backend/       FastAPI API, SQLAlchemy models, and Alembic migrations
database/      SQL Server schema and seed scripts retained for reference
frontend/      React 19 single page app built with Vite
```

## Requirements

- Windows 10/11
- Python 3.11 or newer
- Node.js 20 or newer and npm
- Microsoft SQL Server (local SQL Server Express is suitable for development)
- Microsoft ODBC Driver 18 for SQL Server

## Local setup

### 1. Configure SQL Server and the API

Copy `backend/.env.example` to `backend/.env`, then set the SQL Server instance, database name, ODBC driver, and a private random JWT secret. For Windows integrated authentication, the Windows account running the API must have access to the database. The current connection string uses `Trusted_Connection=yes` and encrypted connections with `TrustServerCertificate=yes` for local development.

Generate a development secret in PowerShell without putting it in source control:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Use SQL Server Management Studio or `sqlcmd` to create the empty `PortfolioHub` database. The database login must be able to create/alter tables when applying migrations.

### 2. Install and migrate the backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run the environment's executable directly: `\.venv\Scripts\python.exe -m uvicorn app.main:app --reload`.

The initial Alembic migration creates the current `users` and `portfolios` tables. For an existing database created with the old `python -m app.init_db` helper, back up the database, compare its schema with `backend/app/models.py`, then mark it at the baseline with `alembic stamp 20261219_0001`. Do not run the baseline migration against tables that already exist. Future changes should be made with a reviewed migration (`alembic revision --autogenerate -m "description"`) and applied using `alembic upgrade head`.

For rollback, inspect the generated SQL and take a database backup first. `alembic downgrade -1` applies the prior migration's downgrade and can drop data; it is not a substitute for restoring a backup.

### 3. Install and start the frontend

In another PowerShell window:

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Set `VITE_API_BASE_URL` in `frontend/.env` if the API is not at `http://127.0.0.1:8000`. Vite embeds this value in the built client, so it must not contain credentials or other secrets. The matching frontend origin must also be listed in the backend `FRONTEND_ORIGINS` setting.

The app is available at `http://localhost:5173`; the API documentation is at `http://127.0.0.1:8000/docs`.

## Configuration

### Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `DB_SERVER` | SQL Server host or instance, such as `localhost\\SQLEXPRESS` |
| `DB_NAME` | Database name |
| `DB_DRIVER` | Installed ODBC driver name |
| `JWT_SECRET_KEY` | Private random signing secret; do not commit it |
| `FRONTEND_ORIGINS` | Comma-separated exact browser origins allowed by CORS |
| `TRUSTED_HOSTS` | Comma-separated accepted HTTP host names |
| `JWT_ISSUER` | Issuer value for signed access tokens |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime |

The current database setup uses Windows integrated authentication. SQL Server username/password authentication, cloud storage, email delivery, and production TLS termination need deployment-specific configuration before production use.

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the FastAPI service; defaults to local port 8000 |

## API currently available

- `POST /register`, `POST /login`, `GET /me`, `PATCH /me`
- `GET /portfolios`, `POST /portfolios`
- `GET /portfolios/{id}`, `PUT /portfolios/{id}`
- `PATCH /portfolios/{id}/publish`, `DELETE /portfolios/{id}`
- `POST /portfolios/{id}/check-slug`, `GET /portfolios/{id}/analytics`
- `GET /p/{slug}` for published portfolio pages
- `GET /templates`, `GET /templates/{id}`, `POST /portfolios/{id}/template`
- Project and skill CRUD under `/portfolios/{id}/projects` and `/portfolios/{id}/skills`
- Experience, education, and social-link CRUD under their corresponding portfolio paths
- `GET /health` for liveness and `GET /health/ready` for database readiness

Interactive OpenAPI documentation is available at `/docs` while the API is running. Protected routes use bearer access tokens. Experience, education, and social-link APIs are available; the visual editor for this content is still in progress.

## Build and checks

```powershell
# Frontend production bundle
cd frontend
npm ci
npm run build

# Backend syntax check
cd ..\backend
python -m compileall -q app

# Backend test suite and dependency audit
pip install -r requirements-dev.txt
python -m pytest
pip-audit -r requirements.txt
```

Build output is written to `frontend/dist`. Deploy it behind a static host configured to serve `index.html` for client-side routes. Run the API with an ASGI server such as Uvicorn behind a TLS-terminating reverse proxy, set exact production CORS/host values, and provide secrets through the deployment environment. Do not use the development reload option in production.

## Database safety

`database/schema.sql` and `database/seed_data.sql` point to the Alembic migration workflow; Alembic is the schema source of truth. Back up production before applying migrations; keep migration scripts under version control and never place credentials in SQL files. `backend/app/init_db.py` runs `alembic upgrade head`.

## Current limitations

- There is no password reset or change-password API, refresh-token/session revocation, rate limiting, email verification, or account settings flow.
- Portfolio editing currently covers title and bio, portfolio content APIs, basic public rendering, and template assignment. Uploads, view analytics, sitemap, and richer SEO APIs are not implemented yet.
- The login token is stored in browser `sessionStorage`; production authentication should move to a reviewed secure session design.
- There is not yet an automated backend/frontend test suite or CI workflow.
- Production SQL Server authentication, TLS certificates, backups, hosting domains, and deployment secrets must be configured for the target environment.
