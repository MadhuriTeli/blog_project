# Build the React SPA with a pinned Node toolchain.
FROM node:22-alpine AS frontend-build
WORKDIR /workspace/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# Install Python dependencies in a reproducible builder stage.
FROM python:3.12-slim-bookworm AS python-builder
COPY --from=ghcr.io/astral-sh/uv:0.11.6 /uv /uvx /bin/
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-install-project --no-dev
COPY backend/ ./backend/
COPY static/ ./static/
COPY --from=frontend-build /workspace/frontend/dist ./frontend/dist
COPY alembic.ini README.md .env.example ./
RUN uv sync --locked --no-dev

# Minimal non-root runtime image. Keep the virtualenv at the same absolute path.
FROM python:3.12-slim-bookworm AS runtime
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PATH="/app/.venv/bin:$PATH" PYTHONPATH="/app/backend" PORT=8000
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app --create-home app
COPY --from=python-builder --chown=app:app /app /app
USER app
EXPOSE 8000
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips ${FORWARDED_ALLOW_IPS:-127.0.0.1}"]
