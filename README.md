# Assel Beauty — أسيـل للجمال

Premium Moroccan COD beauty store. Arabic RTL storefront with FastAPI backend.

## Repository Structure

```
frontend/   Next.js App Router storefront (Arabic RTL, TypeScript, Tailwind)
backend/    FastAPI API (Python 3.12, PostgreSQL, Alembic, MaxMind, CAPI)
docs/       Implementation specs and templates
```

## Domains

| Service  | Domain              |
|----------|---------------------|
| Frontend | https://assel.shop  |
| Backend  | https://api.assel.shop |

## Local Development

### Prerequisites

- Node.js 22+
- Python 3.12+
- Docker & Docker Compose (for full stack)

### Full stack (Docker Compose)

```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
# Edit both .env files with real values

docker compose up --build
```

- Frontend: http://localhost:3000
- Backend:  http://localhost:8000
- PG:       localhost:5432

### Frontend only

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local
npm run dev
```

### Backend only

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate   # Windows
# or: source .venv/bin/activate  (Linux/Mac)
pip install -e ".[dev]"
cp .env.example .env
# Edit .env
alembic upgrade head
uvicorn app.main:app --reload
```

## Environment Variables

### Frontend (`frontend/.env.example`)

```
NEXT_PUBLIC_SITE_URL=https://assel.shop
NEXT_PUBLIC_API_URL=https://api.assel.shop
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=
NEXT_PUBLIC_SNAP_PIXEL_ID=
NEXT_PUBLIC_WHATSAPP_URL=
NEXT_PUBLIC_TRACKING_DEBUG=false
```

### Backend (`backend/.env.example`)

See `backend/.env.example` for full list including:
- `DATABASE_URL` — PostgreSQL async URL
- `GOOGLE_SHEETS_WEBHOOK_URL` / `GOOGLE_SHEETS_WEBHOOK_SECRET`
- `MAXMIND_ACCOUNT_ID` / `MAXMIND_LICENSE_KEY`
- `META_PIXEL_ID` / `META_ACCESS_TOKEN`
- `TIKTOK_PIXEL_ID` / `TIKTOK_ACCESS_TOKEN`
- `SNAP_PIXEL_ID` / `SNAP_ACCESS_TOKEN`

## Production Deployment (Easypanel)

1. Create services `asselbeauty-frontend` and `asselbeauty-backend` in Easypanel.
2. Set env variables from the `.env.example` files.
3. Connect to existing PostgreSQL service `asselbeauty_database`.
4. Backend runs `alembic upgrade head` automatically on container start.
5. Set CORS on backend to `https://assel.shop,https://www.assel.shop`.

## Order Flow

1. Customer lands from Meta/TikTok/Snap ad.
2. Browses product page → `ViewContent` pixel fires.
3. Chooses offer → cart drawer opens → `AddToCart` fires.
4. Clicks checkout → `InitiateCheckout` fires.
5. Enters name + Moroccan phone → `POST /api/v1/orders`.
6. Backend: normalizes phone, MaxMind fraud check, persists order, sends to Sheets + CAPI.
7. Frontend shows 10–15 s upsell modal → optional `POST /api/v1/orders/{id}/upsell`.
8. Browser `Purchase` pixel fires with matching `event_id`.
9. Redirect to `/thank-you`.

## Test Number

`0777307387` is the production test number. Orders with this number are accepted, marked `is_test=true`, forwarded to Sheets with test flag, but **not** sent to ad platforms as real conversions (unless `TRACK_TEST_ORDERS=true`).

## Compliance

- COD only (no payment processing).
- No fake reviews, fake certifications, fake medical claims, or fake scarcity.
- Cosmetic language only — no treatment/cure claims.
- Moroccan mobile numbers required for normal orders.
- MaxMind blocks/holds non-Morocco and VPN/proxy traffic.
