# Coder Acceptance Checklist

Use this checklist before handing the project back.

## Repository

- [ ] `frontend/` exists.
- [ ] `backend/` exists.
- [ ] `docs/` remains in repo.
- [ ] Root `.gitignore` exists.
- [ ] No real secrets committed.
- [ ] README explains local and production setup.

## Frontend

- [ ] Next.js App Router is used.
- [ ] TypeScript is strict enough for production.
- [ ] Tailwind theme includes Assel colors.
- [ ] Site is Arabic RTL.
- [ ] Header includes `AS` circle and brand text.
- [ ] Homepage implemented.
- [ ] About page implemented.
- [ ] Contact page implemented.
- [ ] Collection page implemented.
- [ ] coming-soon product page implemented.
- [ ] Two coming-soon product pages/cards implemented.
- [ ] Product page CTA adds selected offer and opens cart drawer.
- [ ] Cart drawer shows cross-sells.
- [ ] Cart CTA opens checkout modal.
- [ ] Checkout modal has only name and phone fields.
- [ ] Moroccan phone validation works.
- [ ] Checkout upsell appears after valid order.
- [ ] Thank-you page implemented.
- [ ] Browser pixels are deferred.
- [ ] Purchase event does not duplicate on refresh.
- [ ] Mobile sticky CTA works.
- [ ] Image placeholders exist.

## Backend

- [ ] FastAPI app starts.
- [ ] SQLAlchemy async configured.
- [ ] Alembic configured.
- [ ] Migrations create all order tables.
- [ ] Migrations run on container start.
- [ ] `POST /api/v1/orders` works.
- [ ] `POST /api/v1/orders/{id}/upsell` works.
- [ ] Backend recalculates prices.
- [ ] coming-soon product pricing rules are enforced.
- [ ] Test number `0777307387` is accepted and marked `is_test=true`.
- [ ] Normal invalid numbers are rejected.
- [ ] MaxMind minFraud service is implemented.
- [ ] Non-Morocco and suspicious traffic is blocked or held.
- [ ] Google Sheets webhook forwarding works.
- [ ] CAPI services exist for Meta, TikTok, Snap.
- [ ] Phone hashing is server-side.
- [ ] Event dedup ids match frontend event ids.
- [ ] External API failures are logged and do not crash checkout.

## Docker and Deployment

- [ ] Frontend Dockerfile builds.
- [ ] Backend Dockerfile builds.
- [ ] `env.frontend.example` copied into `frontend/.env.example`.
- [ ] `env.backend.example` copied into `backend/.env.example`.
- [ ] Easypanel env values documented.
- [ ] Frontend uses `https://api.assel.shop`.
- [ ] Backend CORS allows `https://assel.shop`.
- [ ] Health checks pass.

## Order Sheet

- [ ] Google Apps Script deployed as web app.
- [ ] Webhook secret configured.
- [ ] Sheet columns match `orders-sheet-template.csv`.
- [ ] Test order reaches sheet with `is_test=true`.
- [ ] Approved order reaches sheet.
- [ ] Held/rejected order handling is clear.

## Tracking QA

- [ ] Meta Pixel PageView works.
- [ ] Meta Purchase browser event uses eventID.
- [ ] Meta CAPI Purchase uses matching event_id.
- [ ] TikTok Pixel events work.
- [ ] TikTok Events API uses matching event_id.
- [ ] Snap Pixel events work.
- [ ] Snap CAPI uses matching event_id/client_dedup_id mapping.
- [ ] Test orders are excluded from real purchase tracking by default.

## CRO QA

- [ ] Homepage explains brand trust quickly.
- [ ] coming-soon product offer is easy to choose.
- [ ] 2-piece offer is visually preferred.
- [ ] No fake reviews/certifications shipped.
- [ ] Compliance-safe copy used.
- [ ] Checkout feels trustworthy and short.
- [ ] Upsell does not block completion indefinitely.
- [ ] Footer policies and contact links exist.
