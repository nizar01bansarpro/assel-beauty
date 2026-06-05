# Google Sheets Webhook

## Goal

The backend sends every accepted, pending review, and test order to a Google Sheet through an Apps Script web app.

Files:

- Apps Script code: `docs/integrations/google-apps-script-webhook.js`
- Sheet header CSV: `docs/templates/orders_sheet_template.csv`

## Setup Steps

1. Create a Google Sheet named `Assel Beauty Orders`.
2. Create a tab named `Orders`.
3. Add headers from `templates/orders_sheet_template.csv`.
4. Open Extensions -> Apps Script.
5. Paste `integrations/google-apps-script-webhook.js`.
6. Set Apps Script property `WEBHOOK_SECRET`.
7. Deploy as Web App.
8. Execute as yourself.
9. Allow access to anyone with the link, because backend will authenticate with shared secret in JSON.
10. Copy the deployment URL.
11. Put it into backend env `GOOGLE_SHEET_WEBHOOK_URL`.
12. Put same secret into backend env `GOOGLE_SHEET_WEBHOOK_SECRET`.

## Backend Payload To Sheet

Backend should send:

```json
{
  "secret": "shared-secret",
  "order": {
    "order_number": "ASL-20260601-000001",
    "created_at": "2026-06-01T16:42:00Z",
    "status": "accepted",
    "is_test_order": false,
    "customer_name": "string",
    "phone_raw": "string",
    "phone_normalized": "+2126XXXXXXXX أو +2127XXXXXXXX",
    "items": [],
    "upsell": {},
    "subtotal": 199,
    "shipping": 0,
    "cod_total": 199,
    "currency": "MAD",
    "utm_source": "",
    "utm_medium": "",
    "utm_campaign": "",
    "utm_content": "",
    "utm_term": "",
    "landing_page": "",
    "referrer": "",
    "source_platform": "",
    "event_id": "",
    "fraud_country": "MA",
    "fraud_risk_score": 2.3,
    "fraud_decision": "allow",
    "notes": ""
  }
}
```

## Failure Handling

If the Sheet webhook fails:

- Do not lose the order.
- Store order in PostgreSQL.
- Mark `sheet_sent_at=null`.
- Store error in `sheet_response_json`.
- Add a retry job or endpoint later.

For v1, backend can retry 3 times with exponential backoff during request, then return success if DB order is created.

## Sheet Columns

The CSV template contains:

- Order identifiers.
- Customer info.
- Items and totals.
- Upsell.
- Attribution.
- Fraud info.
- Confirmation/delivery workflow.
- Notes.

## Test Order

When phone is `0777307387`:

- `is_test_order` must be `TRUE`.
- `status` should be `test`.
- `fraud_decision` should be `test_whitelist`.
- Sheet row should be inserted.
- Ad platform conversion should not be sent.
