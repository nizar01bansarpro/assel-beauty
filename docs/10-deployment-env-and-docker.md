# Deployment, Env, and Docker

## Domains

Frontend:

```text
assel.shop
www.assel.shop
```

Backend:

```text
api.assel.shop
```

## Easypanel

Deploy two services:

- `asselbeauty-frontend`
- `asselbeauty-backend`

Use existing PostgreSQL service:

```text
postgres://asselbeauty:nizarbansar2001@asselbeauty_database:5432/asselbeauty?sslmode=disable
```

Security note:

- Do not commit this real URL into source code.
- Put it only in Easypanel env variables.
- Keep `env.example` files with placeholder values.

## Frontend Dockerfile

Use multi-stage Next.js Docker build.

Required behavior:

- Install dependencies.
- Build Next.js.
- Run production server.
- Expose port 3000.

Example shape:

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 3000
CMD ["npm", "start"]
```

## Backend Dockerfile

Required behavior:

- Install Python dependencies.
- Run Alembic migrations on start.
- Start FastAPI on port 8000.

Example shape:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY pyproject.toml ./
RUN pip install --no-cache-dir .

COPY . .
EXPOSE 8000
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

If shell is unavailable in the final base image, replace with a small Python entrypoint script.

## Frontend Env

See `templates/env.frontend.example`.

Public values only:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_META_PIXEL_ID`
- `NEXT_PUBLIC_TIKTOK_PIXEL_ID`
- `NEXT_PUBLIC_SNAP_PIXEL_ID`
- `NEXT_PUBLIC_TRACKING_DEBUG`

Never put CAPI access tokens in frontend env.

## Backend Env

See `templates/env.backend.example`.

Required groups:

- App.
- Database.
- CORS.
- Google Sheets.
- MaxMind.
- Meta CAPI.
- TikTok Events API.
- Snapchat CAPI.
- Fraud thresholds.
- Test order controls.

## CORS

Allow:

- `https://assel.shop`
- `https://www.assel.shop`
- local dev URLs.

Do not use wildcard CORS in production.

## Health Checks

Backend:

- `/health` returns `{ "ok": true }`.
- `/api/v1/health` returns app version and DB connectivity if possible.

Frontend:

- Next.js root should return 200.

## Database Migration on Start

Backend app start must execute:

```bash
alembic upgrade head
```

Then start uvicorn.

This ensures Easypanel deploys apply migrations automatically.

## GitHub Readiness

Root `.gitignore` should include:

```text
.env
.env.local
.env.*.local
node_modules/
.next/
__pycache__/
.pytest_cache/
.ruff_cache/
.mypy_cache/
dist/
build/
```

Do not commit:

- Real database URL.
- API tokens.
- Pixel access tokens.
- Google webhook secret.
- MaxMind credentials.

## Local Dev

Recommended root `docker-compose.yml`:

- frontend
- backend
- postgres

For local Postgres:

- db: `asselbeauty`
- user: `asselbeauty`
- password: local placeholder

Frontend local:

```bash
npm run dev
```

Backend local:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

## Production Readiness

Before paid traffic:

- SSL works on both domains.
- Backend CORS is locked.
- Order creation works.
- Test number works and is marked test.
- MaxMind rejects non-Morocco VPN/proxy tests.
- Sheets receives orders.
- Meta/TikTok/Snap test events appear.
- Thank-you page does not duplicate purchase on refresh.
- Mobile product page CTA is visible and fast.
