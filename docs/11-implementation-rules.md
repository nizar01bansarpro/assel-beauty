# Implementation Rules

## Coding Standards

General:

- Type everything.
- Keep business rules on the backend.
- Keep frontend fast and focused.
- Avoid overengineering admin features for launch.
- Do not hardcode secrets.
- Use Arabic copy from docs as starting content.

Frontend:

- Prefer server components for static sections.
- Use client components only for cart, checkout, modals, and tracking.
- Keep components small and composable.
- Use Tailwind tokens from the design system.
- Use RTL-safe spacing and layout utilities.
- Avoid absolute positioning for important content.

Backend:

- Validate all request data with Pydantic.
- Recalculate cart totals server-side.
- Use service classes for external integrations.
- Use async httpx clients with timeouts.
- Store external API failures without crashing checkout.
- Keep migration files deterministic.

## Security

Required:

- CORS allowlist.
- Rate limits on order endpoints.
- Input validation.
- No secrets in logs.
- No secrets in frontend.
- Webhook secret for Google Apps Script.
- Idempotency key or duplicate protection for checkout retries.

Recommended:

- Add simple request id middleware.
- Add structured JSON logs.
- Add basic bot protection later if traffic quality is poor.

## Compliance

Do not ship:

- Medical treatment claims.
- Fake certifications.
- Fake reviews.
- Fake before/after results.
- Fake doctor endorsements.
- Unverified SFDA or GMP badges.

Use:

- Cosmetic language.
- Clear usage instructions.
- Patch-test warnings.
- "Results vary" disclaimer.
- Arabic label/ingredient placeholders until real product data arrives.

Moroccan cosmetics context:

- Cosmetic products marketed in Morocco should have Arabic labeling and comply with applicable SFDA/GSO requirements.
- Medical claims are not allowed for cosmetics.
- Certification or registration claims require proof from the merchant.

## Performance Rules

- Defer ad scripts.
- Optimize images.
- Avoid large animation libraries.
- Keep fonts minimal.
- Use static generation where possible.
- Do not load all product page images eagerly.
- Keep checkout JS reliable and small.

## Testing Rules

Frontend tests:

- Phone validation.
- Offer selection.
- Cart add/open behavior.
- coming-soon product upsell eligibility.
- Purchase event dedup prevention.

Backend tests:

- Moroccan phone normalization.
- Test number whitelist.
- Cart price recalculation.
- coming-soon product upsell rules.
- MaxMind decision rules.
- Sheets payload shape.
- CAPI payload shape and hashing.

Manual QA:

- Mobile iPhone width.
- Mobile Android width.
- Desktop RTL layout.
- Checkout modal.
- Cart drawer.
- Thank-you refresh.
- Test order.
- Invalid phone.
- Non-Morocco/VPN simulation.

## Definition of Done

The build is not done until:

- `frontend/` and `backend/` exist.
- Both have Dockerfiles.
- Both have `.env.example`.
- Backend migrations run on start.
- Order flow works end-to-end.
- Test number is accepted and marked test.
- MaxMind env and logic exist.
- Google Sheets webhook template is used.
- Sheet template columns match backend payload.
- Browser pixels are deferred.
- CAPI services exist with hashing and dedup.
- Responsive Arabic pages are implemented.
- Product page CTA adds selected offer to cart and opens cart.
- Cart CTA opens checkout modal.
- Checkout upsell works.
- Thank-you page works.

## Future Enhancements

After launch:

- Admin dashboard.
- Inventory management.
- Real review import.
- WhatsApp order confirmation automation.
- SMS confirmation.
- Abandoned checkout capture.
- Delivery status import.
- Profit/AOV dashboard.
