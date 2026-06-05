# Prompt For AI Coder

Use this prompt with the coding agent that will build the website.

```txt
You are building the Assel Beauty ecommerce project from the docs in `docs/`.

Goal:
Build a production-ready Arabic + Moroccan Darija RTL COD DTC cosmetic store for Morocco at `assel.shop`, with FastAPI backend at `api.assel.shop`.

Read these docs first, in order:
- `docs/README.md`
- `docs/00-project-brief.md`
- `docs/01-brand-positioning-icp.md`
- `docs/02-site-map-and-ux.md`
- `docs/03-design-system.md`
- `docs/04-product-and-offers.md`
- `docs/05-cro-checkout-aov.md`
- `docs/06-frontend-implementation.md`
- `docs/07-backend-architecture.md`
- `docs/08-analytics-pixels-capi.md`
- `docs/09-fraud-and-order-validation.md`
- `docs/10-google-sheets-webhook.md`
- `docs/11-deployment-easypanel.md`
- `docs/12-coding-rules.md`
- `docs/14-arabic-copy-bank.md`

Deliver two app folders:
- `frontend/`: Next.js App Router, React, TypeScript, Tailwind, Arabic/Darija RTL, responsive storefront.
- `backend/`: Python FastAPI, PostgreSQL, Alembic migrations, MaxMind fraud checks, Google Sheets webhook forwarding, CAPI integrations.

Also keep and use:
- `docs/integrations/google-apps-script-webhook.js`
- `docs/templates/orders_sheet_template.csv`

Frontend requirements:
- Arabic RTL layout.
- Brand: `أسيـل للجمال` with English subtext `Assel Beauty`.
- Header logo: `AS` inside rose circle, then Arabic text logo, then English subtext.
- Pages: home, collection, three coming-soon product pages/cards, about, contact, thank you, privacy, returns, terms.
- Coming-soon products are not addable. When products become active, cart drawer opens after product CTA.
- Checkout modal has only name and phone.
- Validate Moroccan phones and allow whitelisted test phone `0777307387`.
- Three coming-soon placeholders for product 1, product 2, and product 3.
- Coming-soon products are not addable to cart.
- Future active product offer defaults: 199 MAD one piece, 279 MAD two pieces, 349 MAD three pieces.
- A relevant product can appear only after valid checkout submit as a 10-15s upsell for 99 MAD.
- Use sample premium placeholders for images, clearly replaceable.
- Implement deferred Meta/TikTok/Snap web pixels.
- Use shared event IDs for browser/server dedupe.

Backend requirements:
- Use FastAPI, Pydantic v2, SQLAlchemy async, Alembic, PostgreSQL.
- Database name is `asselbeauty`, but do not commit real database password.
- Include `backend/.env.example`.
- Run migrations on startup when `RUN_MIGRATIONS_ON_START=true`.
- Order endpoint validates totals server-side and never trusts frontend prices.
- COD only, no payment gateway.
- Use MaxMind minFraud Insights to allow only Morocco IPs and block suspicious VPN/proxy orders.
- Whitelist `0777307387`, mark as test order, bypass normal fraud block, send to Sheet as test, and do not send final conversion to ad platforms.
- Send orders to Google Sheets webhook.
- Implement Meta CAPI, TikTok Events API, and Snapchat CAPI with hashed phone identifiers and dedupe event IDs.
- Include Dockerfile and deployment-ready configuration.

Important business/content rules:
- Do not fake reviews, certificates, lab reports, dermatologist approvals, or manufacturing ownership.
- Use premium branded curation language: `مختار بعناية من أسيـل`.
- Use safe cosmetic claims like `يساعد على تحسين مظهر التصبغات`, not medical cure claims.
- Hide ingredient cards unless ingredient is verified from package/supplier proof.
- Hide certification badges unless real proof assets exist.

Acceptance checklist:
- `frontend/` runs locally.
- `backend/` runs locally.
- Docker builds for both.
- Backend migrations create tables.
- Home/product/collection/checkout/thank-you flows work on mobile.
- Test phone `0777307387` creates `is_test_order=true`.
- Normal Moroccan phone validation works.
- Backend rejects frontend price tampering.
- MaxMind country/risk logic is implemented and testable.
- Google Sheet receives order rows.
- Final conversion events are skipped for test orders.
- Env examples are complete for EasyPanel.
```
