# Coding Rules

## General

- Keep implementation simple and production-ready.
- Use TypeScript in frontend and typed Pydantic schemas in backend.
- Do not hardcode secrets.
- Do not trust frontend prices or totals.
- Do not publish fake proof.
- Use Arabic RTL by default.
- Keep components small and reusable.
- Keep business logic out of UI components where practical.

## Frontend Rules

- Use `dir="rtl"` at root.
- Prefer server components for static content.
- Use client components only for cart, checkout, tracking, and interactive sections.
- Use a single cart store.
- Use a single tracking helper.
- Keep product/offer data typed.
- Validate checkout with `zod`.
- Make modals accessible.
- Load pixels after interactive.
- Do not put CAPI access tokens in frontend.

## Backend Rules

- Use async DB sessions.
- Use Alembic for schema migrations.
- Validate all order totals server-side.
- Normalize phone in one service.
- Isolate MaxMind code in one service.
- Isolate each ad platform CAPI integration.
- Store raw platform responses for debugging.
- Redact phone/secrets in logs.
- Return Arabic customer-facing errors.
- Use generic fraud rejection messages.

## Data Integrity

Server recalculates:

- Item unit price.
- Offer total.
- Upsell eligibility.
- COD total.

Frontend submitted totals are treated as display hints only.

## Tracking Rules

- Generate one `event_id` per semantic event.
- Use the same `event_id` for browser and CAPI.
- Store event IDs with order.
- Do not send final conversion for test orders.
- Include IP and user agent server-side.
- Hash phone before CAPI where required.
- Preserve click IDs from URL/cookies.

## Content Rules

Allowed:

- `يساعد على تحسين مظهر...`
- `يدعم مظهر لون بشرة أكثر توازناً`
- `مختار بعناية من أسيـل`
- `النتائج تختلف حسب نوع البشرة`

Avoid:

- `يعالج نهائياً`
- `يزيل الكلف 100%`
- `مضمون طبياً`
- `معتمد من وزارة...` unless real approval exists.
- Fake review numbers.

## Git And Repo Hygiene

Create:

- Root `.gitignore`.
- `frontend/.env.example`.
- `backend/.env.example`.
- No `.env` committed.
- No real DB URL committed.

Suggested root `.gitignore`:

```gitignore
.env
.env.*
!.env.example
node_modules/
.next/
dist/
build/
__pycache__/
.pytest_cache/
.venv/
*.pyc
```

## Minimum Tests

Frontend:

- Phone validation helpers.
- Offer selector behavior.
- Cart total calculation.
- Checkout validation.
- Tracking helper does not fire final event when `tracking_enabled=false`.

Backend:

- Phone normalization and whitelist.
- Order total recalculation.
- Fraud allow/block.
- Sheet webhook behavior.
- CAPI payload hashing.
