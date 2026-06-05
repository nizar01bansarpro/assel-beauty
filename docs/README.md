# Assel Beauty Docs

This folder is the implementation brief for `assel.shop`, an Arabic + Moroccan Darija COD DTC cosmetic store for Morocco.

The coder should build two deployable applications:

- `frontend/`: Next.js, React, TypeScript, Tailwind, RTL Arabic/Darija storefront.
- `backend/`: Python FastAPI, PostgreSQL, order API, fraud checks, CAPI forwarding, Google Sheet webhook forwarding.

Supporting implementation files in this docs package:

- `integrations/google-apps-script-webhook.js`: paste into Google Apps Script attached to the orders sheet.
- `templates/orders_sheet_template.csv`: create the first row of the Google Sheet from these columns.

Recommended reading order:

1. `00-project-brief.md`
2. `01-brand-positioning-icp.md`
3. `02-site-map-and-ux.md`
4. `03-design-system.md`
5. `04-product-and-offers.md`
6. `05-cro-checkout-aov.md`
7. `06-frontend-implementation.md`
8. `07-backend-architecture.md`
9. `08-analytics-pixels-capi.md`
10. `09-fraud-and-order-validation.md`
11. `10-google-sheets-webhook.md`
12. `11-deployment-easypanel.md`
13. `12-coding-rules.md`
14. `13-ai-coder-prompt.md`
15. `14-arabic-copy-bank.md`

Newer consolidated specs are also available and should be treated as source of truth where they are more specific:

- `01-positioning-icp-copy.md`
- `02-architecture.md`
- `03-design-system.md`
- `04-frontend-spec.md`
- `05-backend-spec.md`
- `06-cro-pages-and-flows.md`
- `07-products-offers-and-aov.md`
- `08-tracking-pixels-and-capi.md`
- `09-fraud-quality-and-cod.md`
- `10-deployment-env-and-docker.md`
- `11-implementation-rules.md`
- `12-coder-acceptance-checklist.md`
- `AI_CODER_PROMPT.md`

Important: the market is Morocco, the currency is MAD, and normal orders must use valid Moroccan mobile numbers. Do not publish fake certificates, fake dermatologist claims, fake lab tests, fake reviews, or unverified ingredient claims. The brand should feel owned and premium through packaging, curation, presentation, Moroccan COD trust, Arabic/Darija copy, and verified proof.
