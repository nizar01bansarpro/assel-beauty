# Backend Architecture

## Stack

Use:

- Python 3.12+
- FastAPI
- Pydantic v2
- SQLAlchemy 2 async
- Alembic
- PostgreSQL
- `asyncpg`
- `httpx`
- `phonenumbers`
- `python-dotenv` for local development
- `structlog` or standard structured logging
- `pytest`, `pytest-asyncio`, `httpx` test client

## Folder Structure

Recommended:

```txt
backend/
  app/
    main.py
    core/
      config.py
      database.py
      logging.py
      security.py
    api/
      routes/
        health.py
        orders.py
        tracking.py
    models/
      order.py
      tracking_event.py
    schemas/
      order.py
      tracking.py
    services/
      fraud.py
      maxmind.py
      sheets.py
      tracking/
        meta.py
        tiktok.py
        snapchat.py
      phone.py
      orders.py
    migrations/
      env.py
      versions/
  alembic.ini
  Dockerfile
  requirements.txt
  .env.example
```

## Environment Example

Create `backend/.env.example`:

```env
APP_ENV=production
APP_NAME=assel-beauty-api
API_BASE_URL=https://api.assel.shop
FRONTEND_ORIGIN=https://assel.shop

DATABASE_URL=postgresql+asyncpg://asselbeauty:<PASSWORD>@asselbeauty_database:5432/asselbeauty
RUN_MIGRATIONS_ON_START=true

GOOGLE_SHEET_WEBHOOK_URL=
GOOGLE_SHEET_WEBHOOK_SECRET=

MAXMIND_ACCOUNT_ID=
MAXMIND_LICENSE_KEY=
MAXMIND_MINFRAUD_ENDPOINT=https://minfraud.maxmind.com/minfraud/v2.0/insights
MAXMIND_RISK_SCORE_BLOCK_THRESHOLD=15
MAXMIND_ALLOW_ONLY_COUNTRY=MA

TEST_PHONE_WHITELIST=0777307387

META_PIXEL_ID=
META_ACCESS_TOKEN=
META_TEST_EVENT_CODE=

TIKTOK_PIXEL_ID=
TIKTOK_ACCESS_TOKEN=
TIKTOK_TEST_EVENT_CODE=

SNAP_PIXEL_ID=
SNAP_ACCESS_TOKEN=

ORDER_ID_PREFIX=ASL
SECRET_KEY=
LOG_LEVEL=INFO
```

Do not commit the real database password. The live internal URL supplied by the owner belongs in EasyPanel env only.

## Database Models

Orders:

- `id`: UUID primary key.
- `order_number`: human-readable unique ID.
- `status`: accepted, rejected, pending_review, test.
- `is_test_order`: boolean.
- `customer_name`.
- `phone_raw`.
- `phone_normalized`.
- `country_code`.
- `currency`: MAD.
- `subtotal`.
- `shipping`.
- `cod_total`.
- `items_json`: JSONB.
- `upsell_json`: JSONB.
- `attribution_json`: JSONB.
- `tracking_json`: JSONB.
- `fraud_json`: JSONB.
- `confirmation_status`.
- `delivery_status`.
- `sheet_sent_at`.
- `sheet_response_json`.
- `created_at`.
- `updated_at`.

Tracking events:

- `id`: UUID.
- `order_id`: nullable.
- `event_id`: unique where applicable.
- `event_name`.
- `platform`: meta, tiktok, snap.
- `payload_json`.
- `response_json`.
- `status`.
- `created_at`.

## API Behavior

`POST /api/orders`:

1. Parse and validate payload.
2. Normalize phone.
3. Check test whitelist.
4. If test phone, create order as `is_test_order=true`, `status=test`, skip fraud block, skip CAPI final conversion.
5. If normal order, require valid Moroccan phone.
6. Run MaxMind minFraud using client IP, user agent, order amount, phone/country when available.
7. Reject if country is not `MA`.
8. Reject or mark pending review if risk score is too high.
9. Create order in DB.
10. Forward order to Google Sheet webhook.
11. Return order response.

Fraud rejection response should be generic:

```json
{
  "error": "ORDER_NOT_ACCEPTED",
  "message": "تعذر قبول الطلب حالياً. يرجى التواصل معنا عبر واتساب."
}
```

Do not tell the user the exact fraud reason.

## Migration On Startup

Backend container entrypoint should run:

```sh
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Only run automatically if `RUN_MIGRATIONS_ON_START=true`.

## CORS

Allow:

- `https://assel.shop`
- local dev URL only in non-production.

Do not allow `*` in production.

## Security

- Validate all totals server-side from product/offer config or DB.
- Do not trust frontend prices.
- Rate limit order endpoint.
- Store request IP and user agent.
- Never log raw secrets.
- Hash or redact phone in logs.
- Use HTTPS only in production.

## Tests

Required backend tests:

- Moroccan phone normalization.
- Test whitelist phone accepted and marked test.
- Non-Moroccan phone rejected.
- Frontend price tampering rejected.
- MaxMind country not `MA` rejected.
- High risk score rejected.
- Google Sheet webhook failure does not lose DB order.
- Test order does not send CAPI final conversion.
