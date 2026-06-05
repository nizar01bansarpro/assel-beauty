# Product And Offers

## Product Catalog

No final products are selected yet. Create three polished coming-soon product slots:

- Product 1: `منتج عناية مختار قريباً`
- Product 2: `منتج تجميل مميز قريباً`
- Product 3: `اختيار جديد للجمال قريباً`

Do not invent product-specific claims, ingredients, certifications, reviews, before/after images, or usage promises.

## Product Offer Logic

Coming-soon products are visible but not addable to cart.

When a product becomes active, use this default offer ladder:

- 1 piece: `199 MAD`
- 2 pieces: `279 MAD`
- 3 pieces: `349 MAD`

Product offer selector for active products must show:

- `قطعة واحدة`
- `قطعتان - قيمة أفضل`
- `ثلاث قطع - التوفير الأعلى`

CTA behavior:

- User selects an offer.
- CTA adds selected offer to cart.
- Cart drawer opens immediately.
- Cart drawer shows cross-sells and checkout CTA.

## Checkout Upsell

After a valid checkout submission, show a 10-15 second relevant-product upsell:

- Price: `99 MAD`
- Only shown inside checkout upsell.
- Never show this discount on the homepage, product page, collection page, or cart drawer.
- If no relevant product is in stock, skip the upsell.

## Product Card Requirements

For coming-soon product cards:

- Image placeholder.
- Name.
- Short emotional headline: `اختيارات جمال كتستاهليها`
- Subheading: `كنحضرو لك منتج جديد بمعايير أسيـل للجمال.`
- Stars: `4.8` with real review count once available.
- Price: hide until product becomes active, or show `عروض تبدأ من 199 درهم` only for active products.
- Badges:
  - `الدفع عند الاستلام`
  - `عرض إطلاق`
  - `الأكثر طلباً`
- CTA: `شاهدي العرض`

Review count must be controlled from real data. Do not hardcode fake counts for production.

## Coming-Soon Product Page Copy

Hero headline:

`منتج عناية مختار قريباً`

Subheadline:

`كنحضرو لك اختيار جديد بمعايير أسيـل: شرح واضح، تجربة طلب موثوقة، والدفع عند الاستلام داخل المغرب.`

Pain section:

`ما كنضيفوش أي منتج حتى نتأكدو من طريقة تقديمه، الصور، المعلومات المهمة، وتجربة الطلب. الهدف ديالنا أنك تختاري وانتي مرتاحة.`

Routine section:

`طريقة الاستعمال والمعلومات النهائية غادي تظهر بعد اختيار المنتج واعتماد تفاصيله.`

Offer explanation:

`العروض غادي تظهر بعد تفعيل المنتج: قطعة، قطعتان، أو ثلاث قطع.`

Trust close:

`طلبك بالدفع عند الاستلام، وبياناتك محفوظة، والتأكيد يتم قبل التجهيز.`

## Ingredient And Science Guidance

Do not publish final ingredient claims until the coder receives real package photos or supplier documents.

Build reusable ingredient cards with this rule:

- If ingredient is verified, show card.
- If not verified, hide card in production.

Possible cards if verified on product packaging:

- Niacinamide: helps improve the appearance of uneven tone and supports skin barrier.
- Vitamin C derivative: supports a brighter-looking complexion.
- Alpha arbutin: commonly used in cosmetic formulas for uneven-looking tone.
- Licorice extract: often used for calming and brightening appearance.
- Tranexamic acid: used in cosmetic formulas targeting the look of discoloration.
- Hyaluronic acid/glycerin: hydration support.

Arabic copy pattern:

`مكوّن معروف في عالم العناية لدعم مظهر لون بشرة أكثر توازناً.`

Add a disclaimer below ingredient cards:

`المكونات النهائية تُعرض حسب العبوة الأصلية للمنتج. النتائج تختلف حسب نوع البشرة والاستمرار في الاستخدام.`

## Reviews And UGC

In code, create data structures for:

- Review name.
- City.
- Skin concern.
- Rating.
- Review text.
- Source.
- Consent flag.
- Media URL.
- Published flag.

Only render reviews where `published=true` and `consent=true`.

Sample review placeholders in development can say:

`مراجعة تجريبية - تستبدل بمراجعة حقيقية قبل الإطلاق`

Never ship those placeholders to production.
