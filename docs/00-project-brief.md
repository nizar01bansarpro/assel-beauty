# Project Brief

## Goal

Build `assel.shop`, an Arabic-first branded DTC beauty store for women in Morocco. The store sells curated dropshipping products at premium prices by making the buying experience feel local, trustworthy, scientific, and emotionally relevant.

Primary brand:

- Arabic name: `أسيـل للجمال`
- English name: `Assel Beauty`
- Domain: `assel.shop`
- Backend domain: `api.assel.shop`
- Database name: `asselbeauty`
- Sales model: cash on delivery only
- Main paid traffic: Snapchat, TikTok, Meta, AI video, UGC, edited demos

## What To Build

Create two folders at repo root:

- `frontend/`: storefront and checkout popup.
- `backend/`: FastAPI order API, tracking API, database, fraud checks, Google Sheets forwarding.

The finished project must include:

- Fully responsive Arabic RTL storefront.
- Home page, About page, Contact page, Collection page, Product landing page, Thank You page.
- Cart drawer with cross-sells.
- Checkout popup with COD order form.
- Phone validation for Moroccan mobile numbers, plus a whitelisted test phone.
- 10-15 second post-submit upsell step before final confirmation.
- Google Sheets webhook forwarding.
- Meta Pixel + CAPI, TikTok Pixel + Events API, Snapchat Pixel + CAPI.
- CAPI/browser deduplication with shared event IDs.
- MaxMind minFraud Morocco-only fraud filter.
- Dockerfiles for frontend and backend.
- Environment examples for EasyPanel.
- Backend migration on startup.

## Product Status

Launch product slots:

- Product 1: coming soon placeholder.
- Product 2: coming soon placeholder.
- Product 3: coming soon placeholder.

No final cosmetic product is selected yet. The coder must not invent product-specific claims, ingredients, certifications, or reviews.

Use placeholders for missing product images. Do not block implementation waiting for final media.

## Commercial Strategy

The store must maximize AOV and conversion without feeling cheap:

- Premium visual identity.
- Strong pain-aware Arabic copy.
- Proof hierarchy: real UGC, verified reviews, real before/after assets if legally usable, ingredient proof only after verification, COD trust, Morocco delivery, privacy assurance.
- Offers framed as treatment routines, not discounts.
- Cross-sells shown in cart and product pages.
- Upsell only after the checkout form has valid name and phone.

## Non-Negotiables

- Arabic is the primary language.
- RTL layout everywhere.
- No payment gateway in v1.
- Orders are COD only.
- Do not commit real secrets.
- Do not commit the live database URL with password. Use env vars only.
- Web pixels must load deferred for speed.
- Server events must hash PII where required.
- Test orders from `0777307387` must be accepted in production and marked as test.
- Test orders should not be sent as real purchase/conversion events to ad platforms.
