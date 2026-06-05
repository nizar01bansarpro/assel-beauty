import Link from 'next/link'
import { ArrowLeft, ChevronDown, Star, Truck, ShieldCheck, ClipboardCheck, BookOpen, CheckCircle2 } from 'lucide-react'
import ImagePlaceholder from '@/components/ui/ImagePlaceholder'
import TrustBadges from '@/components/ui/TrustBadges'
import ProductCard from '@/components/product/ProductCard'
import { products } from '@/content/products'

const whyItems = [
  {
    icon: ShieldCheck,
    title: 'دفع عند الاستلام',
    desc: 'لا حاجة لبطاقة بنكية أو دفع مسبق. تدفع فقط لما يوصل طلبك.',
  },
  {
    icon: ClipboardCheck,
    title: 'مراجعة قبل الشحن',
    desc: 'نتواصل معك لتأكيد الطلب قبل ما نجهزوه، حتى تكوني متأكدة.',
  },
  {
    icon: BookOpen,
    title: 'شرح واضح بالعربية',
    desc: 'كل منتج مع إرشادات استخدام مفصلة بالدارجة والعربية الفصحى.',
  },
  {
    icon: Star,
    title: 'اختيار بمعايير عالية',
    desc: 'كل منتج في أسيـل مختار بعناية قبل ما يتضاف للمتجر.',
  },
]

const howCodSteps = [
  { num: '١', title: 'اختاري المنتج والعرض', desc: 'اختاري من بين عروضنا الواضحة' },
  { num: '٢', title: 'أكدي طلبك', desc: 'اسم ورقم جوال فقط — لا بطاقة بنكية' },
  { num: '٣', title: 'نتواصل معك للتأكيد', desc: 'فريقنا يتصل قبل الشحن' },
  { num: '٤', title: 'تستقبلين وتدفعين', desc: 'الدفع عند الاستلام في يدك' },
]

const skinConcerns = [
  { label: 'بشرة دهنية', icon: '💧' },
  { label: 'بشرة جافة', icon: '🌸' },
  { label: 'بشرة مختلطة', icon: '✨' },
  { label: 'تفتيح البشرة', icon: '☀️' },
  { label: 'العناية بالشعر', icon: '🌿' },
  { label: 'مكياج يومي', icon: '💄' },
]

const faqs = [
  {
    q: 'هل يمكنني إرجاع المنتج؟',
    a: 'نعم، في حالة وجود مشكلة في المنتج أو خطأ في الطلب، نتواصل معك لإيجاد حل مناسب. يمكنك الاطلاع على سياسة الاستبدال للتفاصيل.',
  },
  {
    q: 'كم يستغرق التوصيل؟',
    a: 'يصل طلبك عادة خلال 2-5 أيام عمل داخل المغرب. نتواصل معك لتأكيد التفاصيل قبل الشحن.',
  },
  {
    q: 'هل يمكنني الطلب من أي مدينة مغربية؟',
    a: 'نعم، نوصل لجميع المدن والمناطق داخل المغرب.',
  },
  {
    q: 'ماذا لو لم يعجبني المنتج؟',
    a: 'تواصلي معنا فور استلام الطلب وسنعمل على إيجاد حل يرضيك. رضاك أهم من أي طلب.',
  },
  {
    q: 'هل معلوماتي الشخصية محمية؟',
    a: 'نعم. نستخدم اسمك ورقم جوالك لتأكيد الطلب فقط، ولا نشارك بياناتك مع أي طرف ثالث.',
  },
]

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="bg-cream overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            {/* Text (right in RTL) */}
            <div className="space-y-6 order-2 md:order-1">
              <div className="inline-flex items-center gap-2 bg-rose-soft text-rose-deep text-sm font-medium px-4 py-2 rounded-full border border-rose-primary/20">
                <Truck className="w-4 h-4" />
                دفع عند الاستلام — توصيل داخل المغرب
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-tight">
                عناية مختارة{' '}
                <span className="text-rose-deep">لبشرة أوضح</span>{' '}
                وثقة أعلى
              </h1>

              <p className="text-muted-ink text-base sm:text-lg leading-relaxed max-w-lg">
                أسيـل للجمال تجمع لك منتجات عناية مركزة بتجربة طلب عربية
                واضحة، دفع عند الاستلام، وشرح يساعدك تختارين بثقة.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center gap-2 py-4 px-8 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-bold text-base transition-colors shadow-lg shadow-rose-deep/25 active:scale-[0.98]"
                >
                  اكتشفي المنتجات المختارة
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center gap-2 py-4 px-6 rounded-xl border-2 border-border-soft text-muted-ink hover:border-rose-primary hover:text-rose-deep font-semibold text-base transition-colors"
                >
                  من نحن
                </Link>
              </div>

              {/* Trust strip */}
              <TrustBadges variant="row" className="pt-2" />
            </div>

            {/* Image (left in RTL) */}
            <div className="order-1 md:order-2 flex justify-center">
              <div className="w-full max-w-sm">
                <ImagePlaceholder
                  aspectRatio="portrait"
                  label="أسيـل للجمال"
                  className="shadow-2xl shadow-rose-soft"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Assel Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              لماذا أسيـل؟
            </h2>
            <p className="text-muted-ink text-base max-w-xl mx-auto">
              تجربة تسوق عناية مبنية على الثقة والوضوح
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyItems.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-blush-bg border border-border-soft hover:border-rose-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-rose-soft flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-rose-deep" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-ink font-bold text-base mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-muted-ink text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-blush-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              المنتجات المختارة
            </h2>
            <p className="text-muted-ink text-base">
              كل منتج مختار بعناية ليناسب احتياجات بشرتك
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 py-3 px-6 rounded-xl border-2 border-rose-deep text-rose-deep hover:bg-rose-soft font-semibold text-sm transition-colors"
            >
              عرض جميع المنتجات
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Skin Concerns */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              احتياجات بشرتك
            </h2>
            <p className="text-muted-ink text-base">
              منتجات لكل نوع بشرة وكل احتياج
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {skinConcerns.map((concern) => (
              <Link
                key={concern.label}
                href="/collections"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-blush-bg border border-border-soft hover:border-rose-primary hover:bg-rose-soft text-ink text-sm font-medium transition-all"
              >
                <span>{concern.icon}</span>
                <span>{concern.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Education Block */}
      <section className="py-16 bg-blush-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <ImagePlaceholder
                aspectRatio="landscape"
                label="مكونات المنتج"
                className="shadow-lg"
              />
            </div>
            <div className="space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                شفافية في المكونات
              </h2>
              <p className="text-muted-ink text-base leading-relaxed">
                في أسيـل للجمال، نؤمن بأن تعرفي على ما تضعينه على بشرتك.
                كل منتج يأتي مع قائمة مكونات واضحة وشرح مبسط لفائدة كل
                مكون.
              </p>
              <ul className="space-y-3">
                {[
                  'مكونات مدروسة ومختارة بعناية',
                  'شرح مبسط لكيفية عمل المنتج',
                  'إرشادات استخدام واضحة بالعربية',
                  'لا ادعاءات طبية — فقط نتائج واقعية',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-muted-ink">
                    <CheckCircle2 className="w-4 h-4 text-sage-trust flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How COD Works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              كيف يعمل الدفع عند الاستلام؟
            </h2>
            <p className="text-muted-ink text-base">
              أربع خطوات بسيطة للحصول على طلبك
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howCodSteps.map((step, idx) => (
              <div key={step.num} className="relative text-center">
                {idx < howCodSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 start-full w-full h-0.5 bg-border-soft -translate-y-0.5 z-0" />
                )}
                <div className="relative z-10 inline-flex w-12 h-12 rounded-full bg-rose-deep text-cream font-bold text-lg items-center justify-center mb-4 shadow-md shadow-rose-deep/20">
                  {step.num}
                </div>
                <h3 className="text-ink font-bold text-base mb-1.5">
                  {step.title}
                </h3>
                <p className="text-muted-ink text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Placeholder */}
      <section className="py-14 bg-blush-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-lg mx-auto p-8 rounded-2xl border-2 border-dashed border-border-soft">
            <div className="flex justify-center mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className="w-6 h-6 text-gold-soft/40 fill-gold-soft/20"
                />
              ))}
            </div>
            <p className="text-muted-ink text-base font-medium">
              تقييمات العميلات ستظهر هنا قريباً
            </p>
            <p className="text-muted-ink text-sm mt-2">
              نحن نجمع تجارب حقيقية من عميلاتنا
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              أسئلة شائعة
            </h2>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 gradient-blush">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">
            ابدئي رحلة عنايتك مع أسيـل
          </h2>
          <p className="text-muted-ink text-base leading-relaxed">
            اختيارات مختارة، دفع عند الاستلام، وتجربة طلب واضحة — كل شيء
            لأجلك.
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 py-4 px-8 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-bold text-base transition-colors shadow-lg shadow-rose-deep/25 active:scale-[0.98]"
          >
            اكتشفي المنتجات
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex justify-center">
            <TrustBadges variant="row" />
          </div>
        </div>
      </section>
    </>
  )
}

// FAQ Accordion component (server-side approach using details/summary)
function FaqAccordion({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => (
        <details
          key={idx}
          className="group rounded-xl border border-border-soft bg-blush-bg overflow-hidden"
        >
          <summary className="flex items-center justify-between gap-3 p-5 cursor-pointer list-none select-none hover:bg-rose-soft/30 transition-colors">
            <span className="text-ink font-semibold text-sm">{faq.q}</span>
            <ChevronDown className="w-4 h-4 text-muted-ink flex-shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-5">
            <p className="text-muted-ink text-sm leading-relaxed">{faq.a}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
