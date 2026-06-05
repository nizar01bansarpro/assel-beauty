# Tracking, Pixels, and CAPI

## Goals

Track enough signal for paid acquisition without slowing the site or double-counting conversions.

Platforms:

- Meta Pixel + Meta Conversions API.
- TikTok Pixel + Events API.
- Snapchat Pixel + Conversions API.

## Events

Use these frontend and backend events:

- PageView
- ViewContent
- AddToCart
- InitiateCheckout
- Purchase or Lead based on backend config
- UpsellAccepted custom event

For platform naming:

- Meta: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`.
- TikTok: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `CompletePayment`.
- Snap: `PAGE_VIEW`, `VIEW_CONTENT`, `ADD_CART`, `START_CHECKOUT`, `PURCHASE` or platform-supported equivalents.

## Deduplication

Generate one stable `event_id` per customer action.

For the final conversion:

- Frontend submits `event_id` to backend with order request, or backend returns one.
- Frontend browser pixel and backend CAPI must use the exact same event id.
- Match event name semantics across browser/server.

Platform notes:

- Meta deduplicates browser/server using `eventID` in Pixel and `event_id` in CAPI with matching event name.
- TikTok requires the same `event_id` on Pixel and Events API for deduplication.
- Snap web dedup uses Pixel `client_dedup_id` and CAPI `event_id`; for purchases also include transaction/order id.

## Phone Normalization and Hashing

Frontend:

- Validate for UX.
- Normalize display.
- Do not hash for web pixels unless a specific browser advanced matching implementation is added.

Backend:

- Normalize phone to E.164.
- Moroccan accepted forms: `06XXXXXXXX`, `07XXXXXXXX`, `6XXXXXXXX`, `7XXXXXXXX`, `+2126XXXXXXXX`, `+2127XXXXXXXX`, `002126XXXXXXXX`, `002127XXXXXXXX`.
- Canonical E.164: `+2126XXXXXXXX` or `+2127XXXXXXXX`.
- For Meta and TikTok, hash normalized E.164 form after lower/trim. Use a consistent format. Prefer digits with country code for Snap because Snap docs specify removing non-numeric characters including `+`.
- For Snap, normalize phone by including country code, removing `+`, removing punctuation/spaces, and removing leading `00` if present, then SHA-256 lowercase hex.

Morocco examples:

- Input: `0612345678`
- E.164: `+212612345678`
- Digits-only: `212612345678`

Hashing:

- Use SHA-256.
- Lowercase hex output.
- Do not hash IP, user agent, `_fbp`, `_fbc`, `ttclid`, `_ttp`, or Snap click ids.

## Meta CAPI

Endpoint:

```text
https://graph.facebook.com/{META_API_VERSION}/{META_PIXEL_ID}/events
```

Required env:

- `META_PIXEL_ID`
- `META_ACCESS_TOKEN`
- `META_API_VERSION`

Final conversion payload fields:

- `event_name`: `Purchase` or configured COD event name.
- `event_time`
- `event_id`
- `action_source`: `website`
- `event_source_url`
- `user_data`:
  - `ph`: hashed phone
  - `client_ip_address`
  - `client_user_agent`
  - `fbp`
  - `fbc`
- `custom_data`:
  - `currency`: `MAD`
  - `value`
  - `order_id`
  - `contents`
  - `content_type`: `product`

Browser pixel:

- Load deferred with `next/script`.
- Use `fbq('track', eventName, data, { eventID: eventId })`.

## TikTok Events API

Required env:

- `TIKTOK_PIXEL_ID`
- `TIKTOK_ACCESS_TOKEN`
- `TIKTOK_EVENTS_API_URL`

Conversion event:

- Browser: `ttq.track('CompletePayment', payload, { event_id: eventId })` or current SDK equivalent.
- Server: send `event_id`, timestamp, page URL, user IP/user agent, hashed phone, click ids, contents, value, currency.

Important:

- TikTok commonly expects phone in E.164 style for normalization before hashing in many integrations. Keep backend normalization explicit and documented.
- Preserve `ttclid` and `_ttp` when available.

## Snapchat CAPI

Required env:

- `SNAP_PIXEL_ID`
- `SNAP_ACCESS_TOKEN`
- `SNAP_API_URL`

Conversion event:

- Browser: pass `client_dedup_id` where supported.
- Server: pass matching `event_id`.
- Include `order_id`/transaction id for purchase.
- Include hashed phone as digits-only normalized Moroccan number, e.g. `212612345678`.
- Include IP and user agent.

## Frontend Script Loading

Use a tracking loader:

- Do not block initial render.
- Load after interactive or idle.
- Queue events until scripts are ready.
- Always store `event_id` and event payload locally before dispatch.
- Retry browser dispatch lightly if scripts are delayed.

Do not put CAPI secrets in frontend env.

## Event Payload Standard

Internal tracking event object:

```ts
type TrackingEvent = {
  eventName: 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase' | 'Lead' | 'UpsellAccepted'
  eventId: string
  timestamp: number
  url: string
  referrer?: string
  productIds?: string[]
  contents?: Array<{ id: string; quantity: number; item_price: number }>
  value?: number
  currency: 'MAD'
  orderId?: string
}
```

## UTM and Click ID Capture

On first landing:

- Save UTMs and click IDs to local storage with timestamp.
- Keep latest direct ad click values.
- Attach to checkout request.

Capture:

- `utm_source`
- `utm_medium`
- `utm_campaign`
- `utm_content`
- `utm_term`
- `fbclid`
- `_fbp`
- `_fbc`
- `ttclid`
- `_ttp`
- `ScCid`
- Snap pixel cookies if accessible

## Testing

Add debug mode:

- `NEXT_PUBLIC_TRACKING_DEBUG=true`.
- Console-log normalized event payloads without secrets.
- Backend `TRACKING_DRY_RUN=true` logs CAPI payload shape but does not send.

Test cases:

- Browser Purchase fires once.
- Refresh thank-you does not fire duplicate purchase.
- Backend sends matching event id.
- Test number order is marked test and not sent as real purchase unless explicitly enabled.
- CAPI failures do not fail checkout.
