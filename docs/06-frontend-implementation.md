# Frontend Implementation

## Stack

Use:

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- `shadcn/ui` patterns for accessible primitives, but style them to the Assel design system.
- `react-hook-form` for forms.
- `zod` for validation schemas.
- `zustand` for cart state.
- `@tanstack/react-query` for API mutations if useful.
- `framer-motion` for cart/upsell motion only.
- `lucide-react` for icons.
- `clsx` and `tailwind-merge`.

Do not overbuild a CMS in v1. Product data can live in typed config files, structured so it can later move to the backend.

## Folder Structure

Recommended:

```txt
frontend/
  app/
    layout.tsx
    page.tsx
    collections/page.tsx
    products/[slug]/page.tsx
    about/page.tsx
    contact/page.tsx
    thank-you/page.tsx
    privacy/page.tsx
    returns/page.tsx
    terms/page.tsx
  components/
    brand/
    cart/
    checkout/
    layout/
    product/
    sections/
    tracking/
    ui/
  config/
    brand.ts
    products.ts
    offers.ts
    trust.ts
  lib/
    api.ts
    cart.ts
    events.ts
    phone.ts
    tracking.ts
    utils.ts
  styles/
  public/
  Dockerfile
  next.config.ts
  package.json
  .env.example
```

## Environment Example

Create `frontend/.env.example`:

```env
NEXT_PUBLIC_SITE_URL=https://assel.shop
NEXT_PUBLIC_API_URL=https://api.assel.shop

NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=
NEXT_PUBLIC_SNAP_PIXEL_ID=

NEXT_PUBLIC_ENABLE_DEBUG_TRACKING=false
```

Do not place CAPI tokens in frontend env.

## Product Data Shape

Use a typed config like:

```ts
type Product = {
  id: string;
  slug: string;
  status: "active" | "coming_soon";
  nameAr: string;
  nameEn?: string;
  shortHeadlineAr: string;
  descriptionAr: string;
  imageSlots: string[];
  offers: Offer[];
  upsell?: UpsellOffer;
  trustBadges: string[];
  ingredients: IngredientCard[];
  reviews: Review[];
};
```

Ingredient and review rendering must respect `verified` and `published` flags.

## Cart State

Cart item must store:

- Product ID.
- Product slug.
- Offer ID.
- Quantity.
- Unit price.
- Total price.
- Display label.
- Source page.

Cart actions:

- Add selected offer.
- Remove item.
- Change quantity only if allowed by offer logic.
- Open drawer after add.
- Clear after successful order.

For coming-soon product:

- Do not expose three-piece offer as normal cart selection.
- Add discounted upsell products only through the checkout upsell modal.

## Checkout Form

Form fields:

- `name`
- `phone`

Validation:

- Use `zod`.
- Use frontend validation for UX.
- Backend remains the source of truth.
- Normalize Moroccan phones in frontend for display/API, but send original phone too if useful for debugging.

Phone helper:

- Accept `06XXXXXXXX` or `07XXXXXXXX`, `6XXXXXXXX` or `7XXXXXXXX`, `2126XXXXXXXX أو 2127XXXXXXXX`, `+2126XXXXXXXX أو +2127XXXXXXXX`.
- Normalize to `+2126XXXXXXXX أو +2127XXXXXXXX`.
- Accept `0777307387` as whitelisted test value.

## API Contract

Frontend submits to `POST ${NEXT_PUBLIC_API_URL}/api/orders`.

Payload:

```json
{
  "customer": {
    "name": "string",
    "phone": "string",
    "phone_normalized": "string"
  },
  "items": [
    {
      "product_id": "coming_soon-pigmentation-serum",
      "offer_id": "coming_soon-1",
      "quantity": 1,
      "unit_price": 199,
      "total_price": 199
    }
  ],
  "upsell": {
    "accepted": false,
    "product_id": null,
    "price": 0
  },
  "totals": {
    "subtotal": 199,
    "shipping": 0,
    "cod_total": 199,
    "currency": "MAD"
  },
  "attribution": {
    "utm_source": "",
    "utm_medium": "",
    "utm_campaign": "",
    "utm_content": "",
    "utm_term": "",
    "fbclid": "",
    "ttclid": "",
    "sc_click_id": "",
    "landing_page": "",
    "referrer": ""
  },
  "tracking": {
    "event_id": "uuid",
    "fbp": "",
    "fbc": "",
    "ttp": "",
    "ttclid": "",
    "scid": ""
  }
}
```

Backend returns:

```json
{
  "order_id": "ASL-20260601-000001",
  "status": "accepted",
  "is_test_order": false,
  "tracking_enabled": true,
  "thank_you_url": "/thank-you?order=ASL-20260601-000001"
}
```

If `tracking_enabled=false`, frontend must not fire final purchase/lead web event.

## Tracking Implementation

Create a single event helper:

- Generates event ID before browser event.
- Fires browser pixel with event ID.
- Calls backend tracking endpoint with the same event ID.
- Backend sends CAPI with same event ID for dedupe.

Use deferred pixel scripts:

- Load after page is interactive.
- Do not block render.
- Respect env IDs being empty.

## Performance

Targets:

- Mobile-first.
- Lighthouse performance above 85 on mobile.
- Use optimized images.
- Avoid shipping large component libraries.
- Keep tracking scripts deferred.
- Use static rendering for content pages where possible.

## Accessibility

- Proper labels for checkout fields.
- Keyboard usable cart drawer and checkout modal.
- Focus trap in modals.
- Good contrast.
- Arabic `aria-label`s.
- Do not rely only on color for selected offers.
