# Architecture

## Repository Shape

```text
frontend/
  app/
  components/
  content/
  lib/
  public/
  Dockerfile
  next.config.ts
  package.json
  .env.example

backend/
  app/
    api/
    core/
    db/
    models/
    schemas/
    services/
    main.py
  migrations/
  Dockerfile
  pyproject.toml
  alembic.ini
  .env.example

docs/
```

## Frontend

Use:

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui or Radix UI primitives for accessible dialogs/drawers.
- React Hook Form.
- Zod.
- Zustand for cart/checkout state.
- `libphonenumber-js` for Moroccan phone validation and normalization.
- `next/image` for optimized images.

Site is Arabic-first and RTL. English appears only where brand needs it: "Assel Beauty" under the Arabic logo and optional admin/debug labels.

Frontend owns:

- Marketing pages.
- Product pages.
- Offer selection.
- Cart drawer.
- Checkout modal.
- Checkout upsell modal.
- Thank-you page.
- Browser pixels.
- Sending order creation request to backend.

## Backend

Use:

- Python 3.12.
- FastAPI.
- SQLAlchemy 2.x async.
- Alembic migrations.
- Pydantic v2.
- PostgreSQL.
- httpx.
- structlog or standard logging with JSON format.

Backend owns:

- Order creation.
- Phone normalization and validation defense.
- MaxMind minFraud Insights check.
- Fraud decisioning.
- PostgreSQL persistence.
- Google Sheets webhook forwarding.
- Server-side CAPI events for Meta, TikTok, and Snapchat.
- Idempotency and duplicate order protection.
- Test order handling for whitelisted number.

## Data Flow

1. Customer lands from ad.
2. Frontend captures UTM, click IDs, and pixel cookies:
   - `fbclid`, `_fbp`, `_fbc`
   - `ttclid`, `_ttp`
   - `ScCid`, Snap pixel cookies if available
   - UTM source/medium/campaign/content/term
3. Product page fires `ViewContent` browser event.
4. Customer chooses offer and clicks CTA.
5. Frontend adds selected offer to cart and opens cart drawer.
6. Cart drawer shows cross-sells and order summary.
7. Cart CTA opens checkout modal.
8. Customer enters name and Moroccan mobile number.
9. Frontend validates name and phone.
10. Frontend submits `POST /api/v1/orders`.
11. Backend normalizes phone, detects whitelisted test number, checks MaxMind, stores order, forwards to Sheets, sends server CAPI events, and returns an order id.
12. Frontend fires matching browser `Purchase` events with the same `event_id` returned or confirmed by backend.
13. Frontend shows 10-15 second upsell modal before final thank-you redirect when eligible.
14. If customer accepts upsell, frontend calls `POST /api/v1/orders/{id}/upsell`.
15. Backend updates order, forwards update to Sheets, sends upsell/additional CAPI event if configured.
16. Frontend redirects to `/thank-you?order=...`.

## API Boundaries

Frontend should never call Google Sheets, Meta CAPI, TikTok Events API, Snap CAPI, or MaxMind directly.

Backend should never trust frontend totals. It must recalculate:

- Item prices.
- Offer prices.
- Upsell price.
- Quantity.
- Total.
- Currency.
- COD flag.

## Key Domain Objects

Product:

- `id`
- `slug`
- `name_ar`
- `name_en`
- `short_description_ar`
- `status`: active | coming_soon
- `base_price_mad`
- `images`
- `ingredients`
- `claim_disclaimer`

Offer:

- `id`
- `product_id`
- `label_ar`
- `quantity`
- `price_mad`
- `compare_at_mad`
- `is_primary`
- `is_visible_on_product`
- `is_checkout_upsell`

Order:

- `id`
- `public_order_id`
- `status`
- `customer_name`
- `phone_e164`
- `phone_national`
- `items`
- `subtotal_mad`
- `shipping_mad`
- `discount_mad`
- `total_mad`
- `payment_method`: cod
- `is_test`
- `fraud_status`
- `fraud_score`
- `fraud_reasons`
- `utm`
- `click_ids`
- `pixel_event_ids`
- `ip_address`
- `user_agent`
- `created_at`
- `updated_at`

## Pages

Required frontend routes:

- `/`
- `/about`
- `/contact`
- `/collections`
- `/products/coming-soon-1`
- `/products/coming-soon-2`
- `/products/coming-soon-3`
- `/products/coming-soon-1`
- `/products/coming-soon-2`
- `/thank-you`

Use static content for products first. Keep it easy to move to DB-backed product content later.

## Non-Functional Requirements

- Mobile-first.
- RTL-first.
- Fast load on 4G.
- Defer non-critical scripts.
- Accessible dialogs and drawers.
- No hydration flicker for cart.
- No fake proof.
- Server-side validation for all checkout fields.
- Structured logs for every order and rejected order.
- Do not expose secrets to frontend.
