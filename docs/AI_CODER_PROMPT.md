# Prompt for AI Coder

You are building the Assel Beauty ecommerce store from the docs in this repository.

Read every file in `docs/` before coding, especially:

- `docs/README.md`
- `docs/01-positioning-icp-copy.md`
- `docs/02-architecture.md`
- `docs/03-design-system.md`
- `docs/04-frontend-spec.md`
- `docs/05-backend-spec.md`
- `docs/06-cro-pages-and-flows.md`
- `docs/07-products-offers-and-aov.md`
- `docs/08-tracking-pixels-and-capi.md`
- `docs/09-fraud-quality-and-cod.md`
- `docs/10-deployment-env-and-docker.md`
- `docs/11-implementation-rules.md`
- `docs/12-coder-acceptance-checklist.md`

Build the final repository with:

```text
frontend/
backend/
docs/
```

Frontend requirements:

- Next.js App Router, React, TypeScript, Tailwind CSS.
- Arabic-first mixed with tasteful Moroccan Darija, RTL, responsive.
- Premium Assel Beauty design using the documented brand palette.
- Header with `AS` inside a circle on the right, then Arabic logo `أسيـل للجمال`, then English `Assel Beauty`.
- Pages: home, about, contact, collections, three coming-soon product pages/cards, privacy, returns, terms, thank-you.
- Coming-soon products are not addable. When products become active, product CTA must add selected offer to cart and open the cart drawer.
- Cart drawer must show cross-sells and a CTA that opens checkout.
- Checkout modal has only two fields: name and Moroccan phone number.
- After successful checkout, show the eligible 10-15 second upsell at 99 MAD, then thank-you.
- Add deferred Meta/TikTok/Snap browser pixels with shared event ids for deduplication.

Backend requirements:

- Python FastAPI, PostgreSQL, SQLAlchemy async, Alembic migrations.
- Database name is `asselbeauty`.
- Backend domain is `https://api.assel.shop`.
- Frontend domain is `https://assel.shop`.
- COD only.
- Recalculate all prices server-side.
- Validate Moroccan mobile numbers server-side and normalize to `+2126XXXXXXXX` or `+2127XXXXXXXX`.
- Whitelist `0777307387` as a production test number and mark orders `is_test=true`.
- Use MaxMind minFraud Insights to reject/hold non-Morocco or suspicious VPN/proxy orders.
- Send accepted orders to Google Sheets through the Apps Script webhook.
- Add Meta CAPI, TikTok Events API, and Snap CAPI with server-side hashing and browser/server event deduplication.
- Do not expose secrets in frontend.
- Run database migrations on backend container start.

Product/offer rules:

- The three product slots are coming soon until final cosmetic products are chosen.
- Coming-soon products are not addable to cart.
- Future active product default offers:
  - 1 piece: 199 MAD.
  - 2 pieces: 279 MAD.
  - 3 pieces: 349 MAD.
- Checkout upsell for a relevant product: 99 MAD, only inside checkout upsell.

Templates:

- Use `docs/templates/google-sheets-orders-webhook.js` for Google Apps Script.
- Use `docs/templates/orders-sheet-template.csv` for the Google Sheet columns.
- Use `docs/templates/products-seed.csv` for initial product/offer data.
- Copy env templates into `frontend/.env.example` and `backend/.env.example`.

Acceptance:

- Complete every item in `docs/12-coder-acceptance-checklist.md`.
- Add focused tests for pricing, Moroccan phone validation, test whitelist, MaxMind decisions, Sheets payload, and CAPI payload/hashing.
- Do not ship fake reviews, fake certifications, fake medical claims, or fake scarcity.
