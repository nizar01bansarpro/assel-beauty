# Frontend Spec

## Stack

Use:

- Next.js App Router.
- TypeScript.
- Tailwind CSS.
- shadcn/ui or Radix UI for Dialog, Drawer, Accordion, Toast.
- React Hook Form + Zod.
- Zustand with persistence for cart state.
- `libphonenumber-js` for Moroccan phone validation and normalization.
- `lucide-react` for icons.
- `clsx` and `tailwind-merge`.

Do not add a heavy ecommerce framework. This is a focused COD funnel store.

## App Configuration

Required:

- `app/layout.tsx` sets `lang="ar-MA"` and `dir="rtl"`.
- Use Arabic font from `next/font/google`.
- Metadata for Arabic brand and domain.
- Open Graph image placeholder.
- Sitemap and robots.

Recommended pages:

```text
app/page.tsx
app/about/page.tsx
app/contact/page.tsx
app/collections/page.tsx
app/products/[slug]/page.tsx
app/thank-you/page.tsx
app/privacy/page.tsx
app/returns/page.tsx
app/terms/page.tsx
```

## Product Content

Start with local product content in `content/products.ts`.

All three launch product slots are placeholders until final products are chosen:

```text
coming-soon-1
coming-soon-2
coming-soon-3
```

Status:

```text
coming_soon
```

Once a product becomes active, use default offers:

- 1 piece: 199 MAD.
- 2 pieces: 279 MAD.
- 3 pieces: 349 MAD.

## Cart State

Cart item fields:

- `productId`
- `slug`
- `nameAr`
- `offerId`
- `offerLabelAr`
- `quantity`
- `unitPriceMad`
- `totalPriceMad`
- `image`
- `isUpsell`

Cart actions:

- `addOffer(product, offer)`
- `removeItem(cartItemId)`
- `updateQuantity(cartItemId, quantity)` only where allowed
- `addUpsell(product, offer)`
- `clearCart()`
- `openCart()`
- `closeCart()`

Important:

- Product page CTA adds selected offer and opens cart drawer.
- Coming-soon products are visible but not addable.
- Checkout upsell is a relevant active product at 99 MAD and appears only after a valid checkout submit.

## Checkout UX

Checkout modal fields:

- Name.
- Moroccan phone number.

Validation:

- Name: minimum 2 visible characters.
- Phone: valid Moroccan mobile number, unless it equals test whitelist `0777307387`.
- Accept common Moroccan input styles:
  - `06xxxxxxxx`
  - `07xxxxxxxx`
  - `6xxxxxxxx`
  - `7xxxxxxxx`
  - `+2126xxxxxxxx`
  - `+2127xxxxxxxx`
  - `002126xxxxxxxx`
  - `002127xxxxxxxx`
- Normalize to E.164 for backend: `+2126xxxxxxxx` or `+2127xxxxxxxx`.

Frontend validation is for UX only. Backend must enforce again.

Checkout modal content:

- Order summary.
- COD reminder.
- Trust badges.
- Scarcity line.
- Short social proof block.
- Privacy reassurance.

Checkout CTA behavior:

1. Validate.
2. Generate or request a stable event id for the final conversion event.
3. Submit order to backend.
4. If backend accepts:
   - Show eligible upsell modal for 10-15 seconds.
   - Fire browser conversion with the dedup event id unless backend marks the order as test.
   - Redirect to thank-you after upsell decision or timer.
5. If backend rejects:
   - Show Arabic error message.
   - For fraud hold, use neutral wording: "تعذر تأكيد الطلب حالياً، تواصلي معنا عبر واتساب."

## Upsell Modal

Rules:

- Trigger after valid order creation and before thank-you.
- Duration: 10-15 seconds.
- Price: 99 MAD for a relevant active product.
- This is the only place where a product is discounted.
- Clearly say this is a one-time checkout add-on.
- Buttons:
  - "أضيفيها للطلب"
  - "لا، إكمال الطلب"

If accepted:

- Call backend upsell endpoint.
- Update order summary.
- Continue to thank-you.

## Cross-Sells

Cart drawer must show cross-sells:

- Active product alternatives first.
- Coming soon cards can show "قريباً" and should not be addable.
- When more products are added later, cross-sell products should be relevant to selected item.

Cross-sell card content:

- Product image.
- Short benefit headline.
- Price or offer teaser.
- Rating stars placeholder if real rating exists.
- Add button if active.

## Browser Tracking

Implement a `lib/tracking` module:

- Queue events until scripts load.
- Defer script loading after consent/idle where applicable.
- Always preserve critical checkout event IDs.
- Use a shared `eventId` for browser and server events.

Events:

- `PageView`
- `ViewContent`
- `AddToCart`
- `InitiateCheckout`
- `Purchase`
- `UpsellAccepted` custom event

Do not expose access tokens in frontend.

## Performance

Targets:

- No blocking tracking scripts in `<head>`.
- Use `next/script` with `strategy="afterInteractive"` or lazy/idle loading where appropriate.
- Optimize images.
- Avoid heavy animation libraries.
- Keep homepage LCP clean.
- Cart and checkout components can be client components, but marketing sections should remain server components where practical.

## Error States

Arabic error examples:

- Name: "اكتبي اسمك بشكل واضح."
- Phone: "اكتبي رقم جوال مغربي صحيح."
- Backend fail: "صار خطأ مؤقت. حاولي مرة ثانية أو تواصلي معنا."
- Out of stock: "الكمية الحالية غير متاحة."
- Fraud/rejected: "تعذر تأكيد الطلب حالياً. تواصلي معنا لمساعدتك."

## Thank-You Page

Show:

- Success headline.
- Public order id.
- Summary.
- "سنتواصل معك لتأكيد الطلب قبل الشحن."
- WhatsApp/contact link.
- If `is_test=true`, show a small internal-style test note only if safe, or hide from normal users and log in console in non-production.

Fire no duplicate Purchase event on refresh. Store order id and purchase event id in session storage and prevent duplicate browser fire.
