# Analytics, Web Pixels, And CAPI

## Goals

Track paid traffic accurately without slowing the site:

- Meta Pixel + Meta Conversions API.
- TikTok Pixel + TikTok Events API.
- Snapchat Pixel + Snapchat Conversions API.
- Browser and server event deduplication.
- Deferred web pixels.
- No final conversion events for test orders.

## Events

Track these events:

- `PageView`
- `ViewContent`
- `SelectOffer`
- `AddToCart`
- `OpenCart`
- `BeginCheckout`
- `SubmitLead`
- `UpsellShown`
- `UpsellAccepted`
- `UpsellSkipped`
- `Purchase` or `Lead` after backend accepts order

COD recommendation:

- Start with `Lead` if ad account has weak purchase quality.
- Use `Purchase` when accepted COD orders are reliable and confirmation rate is healthy.
- Store the event type in config so it can be changed without rewriting the flow.

## Deduplication

For every event that is sent by both browser and server:

1. Frontend generates `event_id` UUID.
2. Frontend fires browser pixel with that `event_id`.
3. Frontend calls backend `/api/tracking/event` or includes event ID in `/api/orders`.
4. Backend sends CAPI event with same `event_id`.

Use the same event name and event ID pair per platform where the platform supports dedupe.

Meta:

- Use `event_id` for Pixel/CAPI dedupe.

TikTok:

- Use the event ID field supported by Events API for dedupe.

Snapchat:

- Use `event_id`; for Snap Pixel purchase, map to transaction/client dedupe ID as required by the SDK/API.

## Deferred Web Pixels

Load pixels after the page is interactive. Do not block first paint.

Implementation:

- Create `TrackingScripts` client component.
- Use Next.js `Script` with `strategy="afterInteractive"` or `lazyOnload`.
- Do not render scripts if env ID is empty.
- Keep tracking helper resilient if a pixel is blocked.

## User Identifiers

Collect:

- Phone from checkout.
- IP address server-side.
- User agent server-side.
- Click IDs:
  - Meta: `fbclid`, `_fbp`, `_fbc`.
  - TikTok: `ttclid`, `_ttp`.
  - Snapchat: `_scid`, Snap click ID if present.

Email is not collected in v1.

## Phone Normalization And Hashing

Morocco normalized phone:

- Frontend/backend canonical customer format: `+2126XXXXXXXX أو +2127XXXXXXXX`.

Meta CAPI:

- Hash phone with SHA-256 after normalizing to E.164 with `+`.
- Send lowercase hex digest.
- Include `fbp`, `fbc`, IP, user agent when available.

TikTok Events API:

- Normalize phone to E.164 with leading `+`.
- SHA-256 hash normalized phone.
- Send lowercase hex digest.
- Include `ttclid`, `_ttp`, IP, user agent when available.

Snapchat CAPI:

- Normalize phone before hashing.
- Snap guidance removes non-numeric characters, including `+`, and removes leading zeros before country code.
- For Morocco, hash `2126XXXXXXXX أو 2127XXXXXXXX` as lowercase hex SHA-256.
- Include IP/user agent and `_scid`/cookie identifiers when available.

Never send raw phone to CAPI unless using an official SDK path that explicitly normalizes and hashes it. Prefer manual hashing in backend for consistency.

## Backend Tracking Endpoint

`POST /api/tracking/event`

Purpose:

- Receive non-order events for CAPI where useful.
- Attach IP and user agent server-side.
- Send to enabled platforms.
- Store payload/response.

Payload:

```json
{
  "event_name": "AddToCart",
  "event_id": "uuid",
  "event_time": 1780300000,
  "source_url": "https://assel.shop/products/coming_soon-pigmentation-serum",
  "product_id": "coming_soon-pigmentation-serum",
  "value": 199,
  "currency": "MAD",
  "tracking": {
    "fbp": "",
    "fbc": "",
    "ttp": "",
    "ttclid": "",
    "scid": ""
  }
}
```

For final order events, `/api/orders` can trigger server events after the order is accepted.

## Meta Payload Notes

Send:

- `event_name`: `PageView`, `ViewContent`, `AddToCart`, `Lead`, `Purchase`.
- `event_time`: unix seconds.
- `event_id`: frontend generated UUID.
- `action_source`: `website`.
- `event_source_url`.
- `user_data`:
  - `ph`: SHA-256 hash of `+212...`.
  - `client_ip_address`.
  - `client_user_agent`.
  - `fbp`, `fbc`.
- `custom_data`:
  - `currency`: `MAD`.
  - `value`.
  - `content_ids`.
  - `content_type`: `product`.
  - `order_id` for final event.

## TikTok Payload Notes

Send:

- Event name mapped to TikTok standard events.
- Event ID for dedupe.
- Pixel ID.
- Timestamp.
- Page URL.
- User:
  - hashed phone.
  - IP.
  - user agent.
  - `ttclid`.
  - `_ttp` cookie if available.
- Properties:
  - currency `MAD`.
  - value.
  - contents.
  - order ID.

## Snapchat Payload Notes

Send:

- Event type mapped to Snap standard event.
- Event ID.
- Pixel ID.
- Timestamp.
- Page URL.
- User data:
  - hashed phone using Snap normalization.
  - IP/user agent as required.
  - Snap cookie/click identifiers if available.
- Custom data:
  - currency `MAD`.
  - price/value.
  - item IDs.
  - transaction/order ID.

## Consent And Privacy

Add privacy policy page explaining:

- Tracking for advertising measurement.
- Server-side event sharing.
- Phone used for COD order confirmation.
- Customer can contact support for data removal.

If Morocco privacy compliance requirements expand, update this page before scale.

## Debug Modes

Backend env:

- `META_TEST_EVENT_CODE`
- `TIKTOK_TEST_EVENT_CODE`
- Snap test/debug settings if available.

Frontend:

- `NEXT_PUBLIC_ENABLE_DEBUG_TRACKING=true` logs events to console only in staging/dev.

Production:

- No verbose tracking logs.
- No raw phone in logs.
