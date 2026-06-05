# Backend Spec

## Stack

Use:

- Python 3.12.
- FastAPI.
- Pydantic v2.
- SQLAlchemy 2 async.
- Alembic.
- asyncpg.
- httpx.
- python-dotenv for local dev only.
- phonenumbers.
- uvicorn.
- pytest.

Database:

- PostgreSQL.
- Database name: `asselbeauty`.

## API Routes

Prefix all routes with `/api/v1`.

Required:

- `GET /health`
- `GET /api/v1/health`
- `POST /api/v1/orders`
- `POST /api/v1/orders/{order_id}/upsell`
- `GET /api/v1/orders/{public_order_id}` optional for thank-you summary

## Order Create Request

Request body:

```json
{
  "customer": {
    "name": "string",
    "phone": "string"
  },
  "cart": {
    "items": [
      {
        "product_id": "active_product_id",
        "offer_id": "default_1",
        "quantity": 1
      }
    ]
  },
  "tracking": {
    "event_id": "uuid",
    "fbp": "string",
    "fbc": "string",
    "ttclid": "string",
    "ttp": "string",
    "snap_click_id": "string",
    "utm_source": "string",
    "utm_medium": "string",
    "utm_campaign": "string",
    "utm_content": "string",
    "utm_term": "string",
    "landing_page": "string",
    "referrer": "string"
  }
}
```

Response:

```json
{
  "ok": true,
  "order_id": "uuid",
  "public_order_id": "ASL-20260601-0001",
  "event_id": "same-dedup-id",
  "total_mad": 199,
  "currency": "MAD",
  "is_test": false,
  "upsell": {
    "eligible": true,
    "type": "relevant_product",
    "price_mad": 99,
    "expires_in_seconds": 15
  }
}
```

## Validation

Backend must:

- Strip and validate name.
- Reject empty names and obvious spam strings.
- Normalize phone with `phonenumbers`.
- Accept only Moroccan mobile numbers for normal orders.
- Allow `0777307387` as a whitelisted production test number.
- Mark whitelisted test orders with `is_test=true`.
- Do not send test orders to paid ad CAPI as real conversions unless `TRACK_TEST_ORDERS=true`.
- Still forward test order to Sheets with `is_test=true`.

Moroccan mobile validation:

- Accept domestic `06XXXXXXXX` or `07XXXXXXXX`.
- Accept international `+2126XXXXXXXX` or `+2127XXXXXXXX`.
- Accept `002126XXXXXXXX` or `002127XXXXXXXX` and normalize.
- Normalized E.164 should match `+2126XXXXXXXX` or `+2127XXXXXXXX`.
- Store national format as `06XXXXXXXX` or `07XXXXXXXX`.
- Store hash only where needed for CAPI; keep raw phone in DB only if operationally required and protect it.

## Pricing Authority

Backend must ignore frontend prices.

Create a pricing catalog in backend code or DB seed.

Coming-soon products cannot be ordered until their status becomes `active`.

Default offers for each active product:

- `default_1`: quantity 1, 199 MAD.
- `default_2`: quantity 2, 279 MAD.
- `default_3`: quantity 3, 349 MAD.
- `checkout_upsell_99`: quantity 1, 99 MAD, only after accepted checkout and only inside upsell step.

## Database Tables

Minimum tables:

- `orders`
- `order_items`
- `order_events`
- `tracking_events`

`orders` columns:

- `id` UUID primary key.
- `public_order_id` unique.
- `status`.
- `customer_name`.
- `phone_e164`.
- `phone_national`.
- `phone_sha256`.
- `payment_method`.
- `subtotal_mad`.
- `shipping_mad`.
- `discount_mad`.
- `total_mad`.
- `currency`.
- `is_test`.
- `fraud_status`.
- `fraud_score`.
- `fraud_reasons` JSONB.
- `maxmind_response` JSONB redacted where needed.
- `utm` JSONB.
- `click_ids` JSONB.
- `pixel_event_ids` JSONB.
- `ip_address`.
- `user_agent`.
- `sheet_sync_status`.
- `sheet_sync_error`.
- `created_at`.
- `updated_at`.

`order_items` columns:

- `id` UUID primary key.
- `order_id` FK.
- `product_id`.
- `product_slug`.
- `product_name_ar`.
- `offer_id`.
- `offer_label_ar`.
- `quantity`.
- `unit_price_mad`.
- `total_price_mad`.
- `is_upsell`.
- `created_at`.

`order_events`:

- status history, fraud decisions, sheet sync attempts, CAPI attempts.

## Migrations

Use Alembic.

Backend container start command should run:

```bash
alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000
```

If migration fails, app must not start.

## Google Sheets Webhook

Backend posts every accepted order to the Google Apps Script webhook URL from env.

Send:

- order id
- public order id
- created at
- status
- is test
- customer name
- phone
- products
- quantities
- subtotal
- shipping
- discount
- total
- currency
- payment method
- fraud status
- fraud score
- fraud reasons
- utms
- click ids
- event ids
- ip country
- user agent

If Sheets webhook fails:

- Keep order in DB.
- Mark `sheet_sync_status=failed`.
- Add retry mechanism or admin script later.
- Do not fail the customer checkout after order has been accepted.

## CAPI Dispatch

Send server events after order acceptance.

Required:

- Normalize and hash phone server-side.
- Include IP and user agent.
- Include click IDs/cookies.
- Use same event id as frontend browser pixel event.
- Use `Purchase` / platform equivalent.
- Include `value`, `currency=MAD`, product contents, quantity, order id.

Implement each CAPI provider as a separate service:

- `MetaCapiService`
- `TiktokEventsService`
- `SnapCapiService`

Do not block checkout on ad platform failure. Log and persist attempts.

## Logging

Log:

- order accepted
- order rejected validation
- order rejected fraud
- maxmind result
- sheet sync result
- capi result per platform
- upsell accepted

Never log raw access tokens. Avoid logging full raw phone except where secure operational logs are explicitly intended.
