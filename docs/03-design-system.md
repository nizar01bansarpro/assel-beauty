# Design System

## Direction

Premium Moroccan beauty. Feminine, warm, and trustworthy. Pink is allowed, but it must feel polished, not childish.

Design keywords:

- Soft authority.
- Clean luxury.
- Warm clinical beauty.
- Arabic editorial.
- High trust.

## Palette

Use these as Tailwind theme tokens:

- `rose-deep`: `#8F3D55`
- `rose-primary`: `#C66B85`
- `rose-soft`: `#F7DDE6`
- `blush-bg`: `#FFF6F8`
- `cream`: `#FFF9F2`
- `ink`: `#2B2024`
- `muted-ink`: `#6F5D63`
- `gold-soft`: `#C8A45D`
- `sage-trust`: `#8FA79A`
- `border-soft`: `#E9D6DC`
- `success`: `#2F7D55`
- `warning`: `#B7791F`
- `danger`: `#B42318`

Use `rose-deep` for authority and key actions, `rose-primary` for accents, `blush-bg` for soft sections, `cream` for premium warmth, and `gold-soft` only as a subtle badge/accent.

## Typography

Arabic:

- Primary: IBM Plex Sans Arabic.
- Alternative: Tajawal if simpler.

English:

- Inter or Manrope.

Logo text:

- Arabic brand should be prominent: أسيـل للجمال
- English subline below: Assel Beauty
- Use a heavier Arabic weight for the brand, not a playful script.

## Logo/Header

Header layout in RTL:

- Right side: circular monogram with `AS`.
- Next to it: stacked text logo:
  - أسيـل للجمال
  - Assel Beauty
- Then navigation.
- Left side: cart button.

Monogram:

- Circle background: `rose-deep`.
- Letters: `cream`.
- Border or subtle shadow: `gold-soft` at low opacity.
- Size mobile: 40px.
- Size desktop: 48px.

Header behavior:

- Sticky top.
- Soft blur background on scroll.
- Height should not dominate mobile viewport.
- Cart button must show item count.

## Layout

Max content width: 1200px.

Hero:

- Desktop: Arabic text on the right, image/visual on the left.
- Mobile: text first, image second.

Alternating proof sections:

- Section 1: text right, image left.
- Section 2: image right, text left.
- Continue alternating to avoid monotony.

Cards:

- Rounded 24px.
- Soft border.
- White or cream background.
- Shadow only where needed.

Buttons:

- Primary: rose-deep background, cream text.
- Secondary: cream background, rose-deep text, rose border.
- Sticky mobile CTA on product pages.
- Large tap targets, minimum 44px high.

## Image Placeholders

Create branded placeholders until real images arrive:

- Gradient background using blush/cream.
- Product silhouette block.
- Small label: "صورة المنتج".
- Never use random stock images that imply a different product.

Needed placeholders:

- Homepage hero product/lifestyle visual.
- Collection cards for 3 products.
- coming-soon product gallery: 4 images.
- Ingredient/proof sections: 2-3 visuals.
- About page brand story visual.

## UI Components

Build reusable components:

- `BrandLogo`
- `SiteHeader`
- `SiteFooter`
- `TrustBadge`
- `StarRating`
- `OfferCard`
- `ProductCard`
- `CartDrawer`
- `CheckoutModal`
- `UpsellModal`
- `ProofStrip`
- `BeforeAfterPlaceholder`
- `FAQAccordion`
- `StickyProductCTA`
- `SectionImageText`
- `ScarcityBar`

## Trust Badges

Use consistent icon badges:

- الدفع عند الاستلام
- توصيل داخل المغرب
- مراجعة الطلب قبل الشحن
- إرشادات استخدام واضحة
- اختيار بعناية

Do not add certification badges unless verified.

## Accessibility

- Proper Arabic `lang="ar"` and `dir="rtl"`.
- Dialog focus trap.
- Keyboard close for modals.
- Good color contrast.
- Inputs with labels, not placeholder-only.
- Error messages in Arabic.
- Buttons have clear loading and disabled states.

## Responsive Rules

Breakpoints:

- Mobile: 360-767px.
- Tablet: 768-1023px.
- Desktop: 1024px+.

Mobile priorities:

- Fast hero clarity.
- Offer selection visible early.
- Sticky CTA.
- Cart drawer and checkout modal optimized for thumb use.
- No oversized decorative sections before product proof.
# Design System

## Visual Direction

Premium feminine Moroccan beauty. Pink-related, trustable, not childish.

Use warm rose, ivory, deep plum, and soft gold accents. The site should feel like a real skincare brand with a calm boutique feel.

## Palette

Primary:

- Deep rose: `#9F4968`
- Soft blush: `#F7DDE6`
- Ivory background: `#FFF8F4`

Trust and contrast:

- Deep plum: `#351B2A`
- Warm taupe: `#8B6F65`
- Soft gold: `#C6A15B`

Utility:

- Success green: `#2F7D5A`
- Warning amber: `#B7791F`
- Error red: `#B42318`
- Border: `#E8D7D2`

Do not use bright neon pink or candy gradients.

## Typography

Arabic primary:

- Preferred: `IBM Plex Sans Arabic`
- Alternative: `Tajawal`
- Accent/headings: `Noto Kufi Arabic` if performance budget allows.

English:

- Use same family when possible.
- Keep English secondary and small.

Implementation:

- Use `next/font/google` if acceptable for deployment.
- Otherwise self-host fonts in `frontend/public/fonts`.
- Use `font-display: swap`.

## Layout Rules

- HTML must use `lang="ar"` and `dir="rtl"`.
- Body max width sections: `1280px`.
- Mobile-first spacing.
- Desktop product sections should alternate image/text positions.
- Keep product offer and CTA visible above fold on mobile.
- Use sticky bottom CTA on product pages for mobile.
- Use cart drawer, not full cart page in v1.

## Components

Core components:

- `BrandLogo`
- `Header`
- `MobileMenu`
- `CartDrawer`
- `ProductCard`
- `OfferSelector`
- `TrustBadges`
- `ReviewCard`
- `CountdownScarcity`
- `CheckoutModal`
- `UpsellModal`
- `SectionSplit`
- `FAQAccordion`
- `StickyMobileCTA`
- `Price`
- `SampleImage`

## Image Placeholders

Because final images are not available, create premium placeholders:

- Soft rose background.
- Product silhouette/card.
- Small badge: `صورة مؤقتة`.
- Do not use random stock photos that imply fake results.

Required placeholder slots:

- Home hero image.
- Collection product images.
- coming-soon product hero.
- 3-4 coming-soon product page images:
  - Product bottle/packaging.
  - Texture/application.
  - Routine/shelf scene.
  - UGC/video placeholder.

## Buttons

Primary CTA:

- Deep rose background.
- Ivory text.
- Rounded `999px` or `16px`.
- Strong but elegant shadow.

Secondary CTA:

- Ivory/transparent background.
- Rose border.
- Deep plum text.

Button text examples:

- `اختاري عرضك الآن`
- `أضيفي للسلة`
- `أكملي الطلب بالدفع عند الاستلام`

## Badges

Use small trust badges:

- `الدفع عند الاستلام`
- `توصيل داخل المغرب`
- `خصوصية الطلب`
- `دعم واتساب`
- `كمية محدودة`

Certifications:

- Only render certification badges when the backend/content config has real proof assets.
- If no proof asset exists, do not show the badge in production.

## Motion

Use subtle motion only:

- Fade/slide sections.
- Cart drawer transition.
- Offer selected highlight.
- Upsell timer progress bar.

Avoid heavy animation that slows mobile paid traffic pages.

Suggested library:

- `framer-motion` only where useful.
- No page-wide heavy animation frameworks.
