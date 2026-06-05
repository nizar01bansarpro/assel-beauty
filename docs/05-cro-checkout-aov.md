# CRO, Checkout, And AOV

## Conversion Principles

The store should sell premium COD by reducing doubt:

- Repeat COD and Morocco delivery near every major CTA.
- Show privacy and confirmation promises.
- Explain why bundles are useful for consistency.
- Keep checkout very short.
- Use proof near price, not only at the bottom.
- Keep mobile CTA visible.
- Avoid fake urgency.

## Cart Drawer

Cart opens after any product CTA.

Cart drawer includes:

- Selected items.
- Quantity controls.
- Bundle label.
- Subtotal.
- COD note.
- Trust row: `الدفع عند الاستلام`, `تأكيد قبل التجهيز`, `خصوصية الطلب`.
- Cross-sell area.
- CTA: `إكمال الطلب`

Cross-sells:

- Show active relevant products when available.
- Until product 2 and 3 are real, show coming soon cards or hide cross-sell cards.
- Do not let users add unavailable products.

## Checkout Popup

Triggered from cart CTA.

Fields:

- Name.
- Phone.

Validation:

- Name: at least 2 visible characters, Arabic or English accepted.
- Phone: accept valid Moroccan mobile numbers:
  - `06XXXXXXXX` or `07XXXXXXXX`
  - `6XXXXXXXX` or `7XXXXXXXX`
  - `+2126XXXXXXXX أو +2127XXXXXXXX`
  - `2126XXXXXXXX أو 2127XXXXXXXX`
- Normalize successful Moroccan phone to E.164: `+2126XXXXXXXX أو +2127XXXXXXXX`.
- Test whitelist phone `0777307387` is accepted even though it is not a Morocco format.

Checkout popup must show:

- Order summary.
- COD amount.
- Delivery note.
- Social proof snippet.
- Scarcity line if stock exists.
- Privacy note.

CTA:

- `تأكيد الطلب`

## Post-Submit Upsell

After valid name and phone are submitted:

1. Frontend sends initial order request to backend with status `pending_upsell`.
2. Backend validates fraud and creates the order.
3. Frontend shows a 10-15 second upsell modal.
4. Customer can add the upsell or skip.
5. Frontend sends final decision to backend or includes upsell in the initial submission flow if implementation is simpler.
6. Thank You page is shown.

Upsell rules:

- Only place where product discount appears.
- For active products: show one relevant product upsell for `99 MAD`.
- Generic upsell for other products: relevant product at `99 MAD`.
- Show only if product is in stock.
- Do not show unavailable products.

Upsell copy:

`عرض خاص يظهر مرة واحدة`

`أضيفي منتج مكمل بسعر خاص 99 درهم فقط قبل تجهيز طلبك`

CTA:

- `أضيفيها لطلبي`
- Secondary: `لا شكراً، أكملي الطلب`

Timer:

- 10-15 seconds.
- Progress bar.
- Do not block skip button.

## AOV Tactics

Approved tactics:

- Bundle as routine duration.
- Cart cross-sells.
- One-time post-submit upsell.
- Free shipping threshold only if business supports it.
- COD confirmation call reduces fake orders.

Avoid:

- Too many popups before checkout.
- Deep discount language on premium product page.
- Fake countdowns not tied to real offer windows.
- Fake stock numbers.

## Confirmation And Delivery Quality

Backend should store:

- `confirmation_status`: pending, confirmed, unreachable, cancelled, test.
- `delivery_status`: not_sent, sent, delivered, returned.
- `call_notes`.
- `source_platform`.
- `utm_*`.

The Thank You page should set expectations:

- Confirmation call/WhatsApp before shipping.
- Orders with wrong numbers may be cancelled.
- COD total will be collected on delivery.

## CRO Measurement Events

Track:

- PageView
- ViewContent
- SelectOffer
- AddToCart
- OpenCart
- BeginCheckout
- SubmitLead
- UpsellShown
- UpsellAccepted
- UpsellSkipped
- Purchase or Lead after backend accepts order

For COD stores, use `Purchase` only after backend order acceptance if the ad account strategy optimizes for purchase. Otherwise use `Lead` for initial phase and migrate to `Purchase` when confirmation quality is strong.
