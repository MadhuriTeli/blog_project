# Postly — React + FastAPI

Postly is a single-page React application backed by a versioned FastAPI JSON API.Transactional password-reset email HTML is rendered by the mail service with escaped values.

## Architecture

```text
project/
├── backend/app/
│   ├── api/v1/endpoints/    # HTTP adapters
│   ├── core/                # Settings and security
│   ├── models/              # SQLAlchemy entities
│   ├── schemas/             # Pydantic contracts
│   ├── services/            # Business use-cases
│   ├── repositories/        # Database persistence
│   ├── db/                  # Async session + Alembic migrations
│   └── main.py              # FastAPI composition root
├── frontend/src/
│   ├── app/                 # App composition and lazy routes
│   ├── components/          # Shared UI and layout
│   ├── features/            # Auth, posts, account
│   ├── hooks/               # Reusable React hooks
│   ├── services/             # Typed API client
│   ├── contexts/             # Global auth state
│   ├── types/                # Shared TypeScript contracts
│   └── styles/               # Global design system
├── tests/                   # Backend integration tests
├── infrastructure/          # Docker Compose deployment
├── Dockerfile
├── alembic.ini
└── README.md
```

### Request flow

`React feature → typed API client → FastAPI v1 endpoint → service → repository → SQLAlchemy session → PostgreSQL`

Endpoint handlers own HTTP parsing/status codes. Services own use-cases and authorization/business rules. Repositories own persistence queries. React Router owns client-side navigation. The production container serves the compiled React SPA and API from one origin.

## Local development

Prerequisites: Python 3.12+, `uv`, Node.js 22.12+, npm 10.8+, and PostgreSQL.

1. Create a local `.env` from `.env.example` and configure `DATABASE_URL`, `SECRET_KEY`, `S3_BUCKET_NAME`, and mail settings.
2. Install backend dependencies and apply migrations:



docker compose --env-file .env -f infrastructure/docker-compose.yml <command>. 


```bash
uv sync
uv run alembic upgrade head
```

3. Start FastAPI in one terminal:

```bash
uv run uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

4. Start React in another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/static` to FastAPI. The frontend uses `/api/v1` by default.

## Production build and run

```bash
cd frontend && npm ci && npm run build
cd ..
uv run alembic upgrade head
PYTHONPATH=backend uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers
```

Or build the multi-stage image:

```bash
docker build -t postly:local .
```

For local container orchestration, set `POSTGRES_PASSWORD`, `SECRET_KEY`, and `S3_BUCKET_NAME` in the environment and run:

```bash
docker compose -f infrastructure/docker-compose.yml up --build -d
```

Apply migrations as a release step before deploying a new application version:

```bash
docker compose -f infrastructure/docker-compose.yml exec api alembic upgrade head
```

## API and health endpoints

- `/api/v1/...` — versioned API.
- `/api/docs` and `/api/openapi.json` — API docs in non-production environments.
- `/health/live` — process liveness.
- `/health/ready` — database readiness.

A temporary `/api/...` compatibility alias remains for existing clients/tests. Migrate consumers to `/api/v1/...` and remove the alias in a later breaking release.

## Verification

```bash
uv run pytest -q
cd frontend && npm ci && npm run build
cd .. && uv run alembic heads
```

## Production hardening checklist

For a separate frontend/API origin, set `CORS_ORIGINS` to a JSON array of exact trusted origins; leave it empty for same-origin deployments. Set `FORWARDED_ALLOW_IPS` to the trusted reverse-proxy IP(s) when TLS is terminated upstream.

Before public production exposure: use HTTPS and managed secrets; configure rate limiting for login/reset endpoints at the edge; review JWT browser storage and migrate to secure HttpOnly cookies plus CSRF protection; configure SMTP and S3 least-privilege policies; set up backups/restore tests, centralized logs, metrics, error reporting, and vulnerability scanning. The current architecture provides separation of concerns and container/CI foundations, but these operational controls still need environment-specific setup.






# 1. Clone repository
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd blog_project

# 2. Configure environment
cp .env.example .env
nano .env

# 3. Install backend dependencies
uv sync

# 4. Start PostgreSQL
docker compose --env-file .env -f infrastructure/docker-compose.yml up -d db

# 5. Apply migrations
uv run alembic upgrade head

# 6. Start backend (keep this terminal running)
uv run uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000

# 7. In a second terminal, start frontend
cd blog_project/frontend
npm ci
npm run dev
