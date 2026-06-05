# Site Map And UX

## Routes

Frontend routes:

- `/`: home page.
- `/collections`: all products and coming soon slots.
- `/products/coming_soon-pigmentation-serum`: main product landing page.
- `/about`: about the brand.
- `/contact`: contact and support.
- `/thank-you`: order confirmation page.
- `/privacy`: privacy policy.
- `/returns`: returns and COD policy.
- `/terms`: terms.

Backend routes:

- `GET /health`
- `POST /api/orders`
- `GET /api/orders/{order_id}` for internal/admin use only if protected.
- `POST /api/tracking/event` for CAPI forwarding after frontend web event fires.

## Header

Desktop RTL order:

- Right: brand lockup.
- Center/right: menu links.
- Left: cart button.

Mobile:

- Right: brand lockup.
- Left: cart button and menu drawer.
- Sticky top header after scroll.

Brand lockup:

- Circle with `AS` in brand rose color.
- Arabic text `أسيـل للجمال`.
- Smaller English text `Assel Beauty`.

Menu:

- الرئيسية
- المجموعة
- من نحن
- تواصل معنا

Cart:

- Icon with item count.
- Opens cart drawer.

## Home Page Structure

1. Hero:
   - Right: headline, trust badges, offer CTA.
   - Left: premium product/skin-care image placeholder.
   - Headline: `عناية مختارة لبشرة أوضح وثقة أكثر`
   - Subheadline: `منتجات جمال مختارة بعناية للمرأة المغرب، مع شرح واضح، دفع عند الاستلام، وتوصيل داخل المغرب.`
   - CTA: `تسوقي العروض`
   - Secondary CTA: `شاهدي المنتج الأكثر طلباً`

2. Trust strip:
   - `الدفع عند الاستلام`
   - `توصيل داخل المغرب`
   - `خصوصية في الطلب`
   - `دعم واتساب`

3. Problem-aware section:
   - Text right, image left.
   - Talk about pigmentation, uneven tone, sun exposure, post-acne marks, confidence.

4. Featured product:
   - Product card for coming-soon product serum.
   - Stars, review count placeholder, price from `199 درهم`.
   - Offer cards: one piece and two pieces.
   - CTA opens product page or adds chosen offer to cart if selected.

5. "Why Assel" authority section:
   - Curated selection.
   - Arabic instructions.
   - COD and local delivery.
   - Real customer proof.
   - Clear policies.

6. Social proof carousel:
   - Placeholder reviews until real reviews exist.
   - Clearly mark sample content in code/data until replaced.
   - Do not publish fake reviews in production.

7. Ingredient/science teaser:
   - Explain that ingredient cards are verified from packaging.
   - Use "helps improve the look of" language.

8. Routine/AOV section:
   - Encourage bundles as continuity routine.
   - `عبوتين تكفيك فترة أطول وتساعدك تلتزمين بالروتين`.

9. FAQ:
   - COD.
   - Delivery.
   - Suitable skin types.
   - When to expect visible appearance changes.
   - Privacy.

10. Footer.

## Collection Page

Purpose: make the store look like a real brand collection, not one-product dropship.

Cards:

- coming-soon product pigmentation serum: active.
- Product 2: coming soon.
- Product 3: coming soon.

Coming soon cards should collect interest:

- `قريباً`
- `منتج عناية جديد يتم اختياره بعناية`
- Button: `نبّهيني عند توفره`

For v1, the button can open WhatsApp/contact or disabled state.

## Product Landing Page Structure

Use alternating desktop sections:

- Section 1: text right, image left.
- Section 2: image right, text left.
- Continue alternating.

Sections:

1. Hero with product image, stars, promise, price, offer selector, CTA.
2. Pain section: pigmentation, sun marks, uneven tone.
3. Routine explanation: how to use, when, sunscreen reminder.
4. Ingredient proof cards, only after verification.
5. Real proof section: videos, reviews, before/after if legal and real.
6. Offer stack: one piece, two pieces; third unit only as checkout upsell.
7. Trust/security strip: COD, delivery, privacy, WhatsApp.
8. FAQ.
9. Sticky mobile CTA.

## Footer

Columns:

- Brand: short promise and logo lockup.
- Shop: home, collection, product.
- Support: contact, WhatsApp, returns, privacy.
- Trust: COD, Morocco delivery, secure data, support hours.

Footer text:

`أسيـل للجمال متجر عناية عربي يختار منتجاته بعناية لتجربة شراء واضحة وموثوقة داخل المغرب.`

## Thank You Page

Show:

- Order number.
- Customer first name if available.
- Selected items.
- Total COD amount.
- Message: `تم استلام طلبك بنجاح`
- Next step: `سيتواصل معك فريق التأكيد قبل تجهيز الطلب.`
- WhatsApp support link.
- No extra payment request.

If test order:

- Show internal/test label only if behind debug flag, not to normal customers.
