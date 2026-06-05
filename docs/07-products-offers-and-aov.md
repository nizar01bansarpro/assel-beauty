# Products, Offers, and AOV

## Launch Product Status

No final products are selected yet. The site should launch with three polished coming-soon product slots until the merchant chooses the actual cosmetic products.

Do not create fake product details, fake ingredient lists, fake certifications, fake before/after images, or fake reviews.

## Product Slot 1

Name:

> منتج عناية مختار قريباً

Slug:

```text
coming-soon-1
```

Status:

```text
coming_soon
```

Copy:

> كنحضرو لك اختيار جديد بمعايير أسيـل للجمال: شكل راقي، شرح واضح، وتجربة طلب موثوقة داخل المغرب.

No add to cart.

## Product Slot 2

Name:

> منتج تجميل مميز قريباً

Slug:

```text
coming-soon-2
```

Status:

```text
coming_soon
```

Copy:

> منتج جديد غادي يتضاف من بعد ما نعتمدو الصور، طريقة الاستعمال، والمعلومات المهمة.

No add to cart.

## Product Slot 3

Name:

> اختيار جديد للجمال قريباً

Slug:

```text
coming-soon-3
```

Status:

```text
coming_soon
```

Copy:

> مساحة مخصصة لمنتج ثالث من اختيارات أسيـل للجمال.

No add to cart.

## Default Future Product Offers

For each future active product:

- 1 piece: 199 MAD.
- 2 pieces: 279 MAD.
- 3 pieces: 349 MAD.

Offer labels:

- "قطعة واحدة - تجربة"
- "قطعتان - قيمة أفضل"
- "ثلاث قطع - التوفير الأعلى"

Default best-value badge:

- 3 pieces.

## Checkout Upsell

After the customer submits a valid checkout form, show a 10-15 second upsell modal.

Rules:

- Relevant product only.
- Price: 99 MAD.
- This is the only place where a product is discounted.
- Do not show this discount on product pages, cart drawer, homepage, or collection page.
- If there is no relevant in-stock product, skip the upsell and go to thank-you.

Upsell copy:

> إضافة ذكية قبل تجهيز طلبك
>
> أضيفي منتج مكمل بسعر خاص 99 درهم فقط. العرض كيبان غير هنا ومتاح قبل ما نجهزو الطلب.

## AOV Strategy

Primary AOV levers:

- Bundle offers.
- Cart cross-sells.
- Checkout upsell.
- Free-shipping threshold if the merchant later wants it.
- Scarcity around batch/stock, not fake countdowns.

Future product examples:

- 1 piece: 199 MAD.
- 2 pieces: 279 MAD.
- 3 pieces: 349 MAD.
- Checkout upsell relevant product: +99 MAD.

## Cross-Sell Logic

Cart drawer should show:

1. Active products not already in cart.
2. Relevant coming-soon cards below active cross-sells.
3. Future products tagged by concern:
   - pigmentation
   - glow
   - hydration
   - body care
   - fragrance

Do not discount cross-sells in the cart drawer. The special 99 MAD price is only for checkout upsell.

## Scarcity Rules

Allowed:

- "دفعة محدودة"
- "العرض متاح للطلبات المؤكدة اليوم"
- "قد تتغير العروض حسب توفر الكمية"

Avoid unless backed by real inventory:

- Live stock counters.
- Fake number of people viewing.
- Fake countdown timers.
- Fake "sold today" counters.

## Pricing Display

Use MAD consistently:

- `199 درهم`
- `MAD 199` can appear in structured data or English technical contexts.

Show compare-at only if there is a real merchant-approved reference price.

## Product Images

Each future product page needs:

- Product hero image.
- Bottle/pack image.
- Texture or application image.
- Routine/lifestyle image.
- Ingredient/benefit visual.

Until real images exist, use branded placeholders. Do not use unrelated product photos.
