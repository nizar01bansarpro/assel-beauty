# Fraud, Order Quality, and COD

## Goals

COD stores lose money on fake orders, invalid numbers, non-deliverable traffic, and low-intent leads. The backend must protect order quality before sending to fulfillment.

Required:

- Morocco-only normal orders.
- Valid Moroccan mobile phone.
- MaxMind minFraud Insights check.
- Block or hold suspicious VPN/proxy/anonymizer traffic.
- Whitelist `0777307387` for production test orders.

## Test Number

Whitelisted number:

```text
0777307387
```

Behavior:

- Accept as a production test number and bypass normal phone/fraud rejection.
- Mark order as `is_test=true`.
- Mark `fraud_status=test_whitelist`.
- Forward to Google Sheets with `is_test=true`.
- Do not send as real Purchase to ad platforms unless `TRACK_TEST_ORDERS=true`.
- Do not include in revenue metrics unless the dashboard explicitly filters test orders.

## Phone Quality

Normal orders:

- Accept only Moroccan mobile numbers.
- Normalize to `+2126XXXXXXXX` or `+2127XXXXXXXX`.
- Store national as `06XXXXXXXX` or `07XXXXXXXX`.
- Reject landline, international non-Morocco, too-short, too-long, repeated digits, and obvious fake numbers.

Suspicious phone patterns:

- Same digit repeated, like `0666666666`.
- Sequential numbers.
- Too many orders from same phone in short time.
- Same IP creating many numbers.

Recommended velocity checks:

- Max 2 orders per phone per 24h unless test.
- Max 3 orders per IP per hour.
- Max 5 failed attempts per IP per hour.

## MaxMind minFraud

Use minFraud Insights, not only GeoIP, because Insights returns risk and anonymizer signals.

Endpoint:

```text
https://minfraud.maxmind.com/minfraud/v2.0/insights
```

Request should include:

- `device.ip_address`
- `billing.country`: `MA`
- `billing.phone_number`
- `billing.phone_country_code`: `212`
- `order.amount`
- `order.currency`: `MAD`
- `order.referrer_uri`
- `shopping_cart`

Decision signals:

- Country ISO code must be `MA` for normal orders.
- Reject if IP is clearly non-Morocco unless allowlist is configured.
- Reject or hold if:
  - `risk_score` is high.
  - `traits.is_anonymous` is true.
  - `traits.is_anonymous_vpn` is true.
  - `traits.is_public_proxy` is true.
  - `traits.is_tor_exit_node` is true.
  - `traits.is_hosting_provider` is true.
  - risk reasons include anonymous network or suspicious velocity.

Suggested thresholds:

- `risk_score < 10`: approve.
- `10 <= risk_score < 30`: approve if Moroccan mobile and no anonymizer flags.
- `30 <= risk_score < 60`: hold for manual review.
- `risk_score >= 60`: reject.
- Any TOR/public proxy/hosting provider: reject unless explicitly allowlisted.
- VPN: hold or reject depending on confidence. Start with hold if score is low, reject if score is moderate/high.

Use env variables for thresholds.

## Fraud Statuses

Use:

- `approved`
- `held_manual_review`
- `rejected_non_morocco`
- `rejected_invalid_phone`
- `rejected_high_risk`
- `rejected_anonymizer`
- `test_whitelist`
- `maxmind_unavailable_approved`
- `maxmind_unavailable_held`

Recommended MaxMind failure policy:

- If MaxMind is unavailable, do not blindly reject all orders.
- If phone is a valid Moroccan mobile and velocity checks pass, accept with `maxmind_unavailable_approved` or hold based on env `MAXMIND_FAIL_MODE`.
- Default for launch: `hold` if ad spend is high, `approve` if volume is low and manual confirmation is strong.

## Customer Messaging

Do not tell suspicious users exactly why they were blocked.

Use neutral frontend message:

> تعذر تأكيد الطلب حالياً. تواصلي معنا عبر واتساب لمساعدتك.

For invalid phone:

> كتبي رقم هاتف مغربي صحيح.

## Order Confirmation Quality

Because this is COD, the sheet should support confirmation workflow:

Statuses:

- `new`
- `confirmed`
- `no_answer`
- `wrong_number`
- `cancelled`
- `shipped`
- `delivered`
- `returned`
- `test`

Add fields:

- confirmation notes
- call attempts
- confirmed at
- assigned agent

## Backend Enforcement

Order create sequence:

1. Validate request schema.
2. Normalize phone.
3. Check test whitelist.
4. Recalculate cart.
5. Run velocity checks.
6. Run MaxMind unless test whitelist.
7. Decide fraud status.
8. Store order and fraud decision.
9. If approved/test, forward to Sheets.
10. If held, store and optionally forward with held status based on env.
11. Send CAPI only for approved non-test orders unless configured otherwise.

## Audit Trail

Store fraud decision details in `order_events`:

- reason code
- risk score
- country
- anonymizer flags
- threshold values
- decision timestamp

This is essential for improving order quality after ad campaigns start.
