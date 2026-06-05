# Fraud And Order Validation

## Goal

Because this is COD, fake orders are expensive. The backend must only accept normal orders when:

- Phone is valid Moroccan mobile.
- IP geolocation is Morocco.
- MaxMind risk score is below threshold.
- IP is not suspicious, anonymous, proxy/VPN/Tor when MaxMind indicates it.

Exception:

- Phone `0777307387` is whitelisted for production testing and must be marked as a test order.

## Phone Validation

Normal accepted Moroccan mobile formats:

- `06XXXXXXXX` or `07XXXXXXXX`
- `6XXXXXXXX` or `7XXXXXXXX`
- `2126XXXXXXXX أو 2127XXXXXXXX`
- `+2126XXXXXXXX أو +2127XXXXXXXX`

Normalize to:

- `+2126XXXXXXXX أو +2127XXXXXXXX`

Reject:

- Landlines.
- Too short/too long numbers.
- Non-Morocco numbers.
- Repeated dummy numbers unless whitelisted.

Whitelist:

- `0777307387`
- Accept regardless of Moroccan phone format.
- Mark `is_test_order=true`.
- Set order status to `test`.
- Send to Google Sheet with test flag.
- Do not send final conversion CAPI/browser event.

## MaxMind minFraud

Use MaxMind minFraud Insights endpoint:

- `https://minfraud.maxmind.com/minfraud/v2.0/insights`

Auth:

- Account ID.
- License key.
- Store in backend env only.

Recommended request data:

- IP address.
- User agent.
- Order amount.
- Currency `MAD`.
- Billing/shipping country if collected.
- Event time.
- Transaction/order ID.
- Shop ID `assel.shop`.

Response fields to inspect:

- `risk_score` / `riskScore`.
- `country.iso_code`.
- `registered_country.iso_code`.
- IP risk fields.
- Risk reasons.
- Anonymous/proxy indicators if present.

Rules:

- If test phone, skip block and mark test.
- If country is not `MA`, reject.
- If risk score >= `MAXMIND_RISK_SCORE_BLOCK_THRESHOLD`, reject or pending review.
- Default threshold: `15`.
- If anonymous IP/proxy/Tor risk reason exists, reject.
- If MaxMind is unavailable, use `MAXMIND_FAIL_MODE`.

Recommended fail mode:

- Production: `pending_review` or reject normal order.
- Development: allow.

Add env:

```env
MAXMIND_FAIL_MODE=pending_review
```

## Client IP Handling

Behind EasyPanel/reverse proxy:

- Read trusted forwarded headers only if proxy is trusted.
- Prefer `X-Forwarded-For` first public IP.
- Store the resolved IP in order fraud JSON.

Do not let arbitrary clients spoof IP if the app is exposed directly.

## Order Acceptance States

Use:

- `accepted`: normal order accepted.
- `test`: whitelisted test order.
- `pending_review`: order stored but needs manual review.
- `rejected`: order rejected.

Frontend behavior:

- `accepted`: show upsell/thank you.
- `test`: show normal thank you, but backend marks test.
- `pending_review`: show softer thank you like `تم استلام طلبك وسيتم التحقق منه`.
- `rejected`: show support message, no final conversion event.

## Rate Limiting

Add rate limits:

- Per IP for `/api/orders`.
- Per phone per day.
- Per session per hour.

Suggested:

- Max 3 orders per phone per 24h.
- Max 5 order attempts per IP per hour.

Store rejected attempts if useful for debugging, but avoid storing unnecessary PII.

## Manual Review Signals

Store in `fraud_json`:

- IP.
- Country.
- Risk score.
- Risk reasons.
- User agent.
- MaxMind request ID if returned.
- Phone normalized.
- Whitelist result.

Do not expose these details to customer-facing UI.

## Tests

Create unit tests for:

- `+2126XXXXXXXX أو +2127XXXXXXXX` accepted.
- `06XXXXXXXX` or `07XXXXXXXX` normalized to `+2126XXXXXXXX أو +2127XXXXXXXX`.
- `6XXXXXXXX` or `7XXXXXXXX` normalized to `+2126XXXXXXXX أو +2127XXXXXXXX`.
- Non-Morocco number rejected.
- `0777307387` accepted as test.
- Test order skips MaxMind hard block.
- MaxMind country `AE` rejected.
- Risk score `20` rejected with default threshold `15`.
- MaxMind unavailable follows fail mode.
