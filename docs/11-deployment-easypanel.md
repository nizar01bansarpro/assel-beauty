# Deployment On EasyPanel

## Services

Deploy three services:

- Frontend: Next.js app at `assel.shop`.
- Backend: FastAPI app at `api.assel.shop`.
- PostgreSQL: existing service/database `asselbeauty`.

Database already exists. Keep the internal database URL in EasyPanel env only.

## Frontend Dockerfile

Expected file: `frontend/Dockerfile`.

Recommended:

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

Expected file: `backend/Dockerfile`.

Recommended:

```dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["sh", "-c", "if [ \"$RUN_MIGRATIONS_ON_START\" = \"true\" ]; then alembic upgrade head; fi && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

## EasyPanel Frontend Env

Set:

```env
NEXT_PUBLIC_SITE_URL=https://assel.shop
NEXT_PUBLIC_API_URL=https://api.assel.shop
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=
NEXT_PUBLIC_SNAP_PIXEL_ID=
NEXT_PUBLIC_ENABLE_DEBUG_TRACKING=false
```

## EasyPanel Backend Env

Set:

```env
APP_ENV=production
FRONTEND_ORIGIN=https://assel.shop
DATABASE_URL=postgresql+asyncpg://asselbeauty:<PASSWORD>@asselbeauty_database:5432/asselbeauty
RUN_MIGRATIONS_ON_START=true
GOOGLE_SHEET_WEBHOOK_URL=
GOOGLE_SHEET_WEBHOOK_SECRET=
MAXMIND_ACCOUNT_ID=
MAXMIND_LICENSE_KEY=
MAXMIND_ALLOW_ONLY_COUNTRY=MA
MAXMIND_RISK_SCORE_BLOCK_THRESHOLD=15
TEST_PHONE_WHITELIST=0777307387
META_PIXEL_ID=
META_ACCESS_TOKEN=
TIKTOK_PIXEL_ID=
TIKTOK_ACCESS_TOKEN=
SNAP_PIXEL_ID=
SNAP_ACCESS_TOKEN=
ORDER_ID_PREFIX=ASL
SECRET_KEY=
```

## Health Checks

Backend:

- Path: `/health`
- Expected response: `200 {"status":"ok"}`

Frontend:

- Path: `/`
- Expected response: `200`

## Release Checklist

Before production:

- Replace all sample images or clearly mark them as product placeholders.
- Remove development placeholder reviews.
- Verify phone validation.
- Submit a test order with `0777307387`.
- Confirm Sheet receives test order with `is_test_order=TRUE`.
- Confirm test order does not send final purchase/lead CAPI event.
- Submit normal Morocco test using approved IP or staging mode.
- Confirm Meta/TikTok/Snap test event tools receive deduped events.
- Confirm MaxMind credentials work.
- Confirm CORS blocks non-allowed origins.
- Confirm database migration runs once successfully.
