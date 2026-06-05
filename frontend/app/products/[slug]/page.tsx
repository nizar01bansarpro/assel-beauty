import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Clock, ShieldCheck, Truck, ClipboardCheck, BookOpen, ChevronDown } from 'lucide-react'
import ImagePlaceholder from '@/components/ui/ImagePlaceholder'
import OfferSelector from '@/components/product/OfferSelector'
import { getProductBySlug, products } from '@/content/products'

interface Props {
  params: { slug: string }
}

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProductBySlug(params.slug)
  if (!product) return {}
  return {
    title: `${product.nameAr} | أسيـل للجمال`,
    description: product.shortDescriptionAr,
  }
}

const trustItems = [
  { icon: ShieldCheck, label: 'الدفع عند الاستلام' },
  { icon: Truck, label: 'توصيل داخل المغرب' },
  { icon: ClipboardCheck, label: 'مراجعة قبل الشحن' },
  { icon: BookOpen, label: 'إرشادات واضحة بالعربية' },
]

const productFaqs = [
  {
    q: 'هل يمكنني الإرجاع لو ما عجبنيش المنتج؟',
    a: 'نعم، تواصلي معنا خلال 48 ساعة من الاستلام وسنجد حلاً مناسباً لك.',
  },
  {
    q: 'كم يستغرق التوصيل؟',
    a: 'التوصيل خلال 2-5 أيام عمل داخل المغرب. نتواصل للتأكيد قبل الشحن.',
  },
  {
    q: 'هل المنتج مناسب لجميع أنواع البشرة؟',
    a: 'إرشادات الاستخدام الكاملة وتفاصيل المكونات ستُضاف قريباً لمساعدتك في الاختيار.',
  },
  {
    q: 'هل يمكنني طلب أكثر من منتج؟',
    a: 'بالطبع، يمكنك إضافة عدة منتجات وإتمام طلب واحد بالدفع عند الاستلام.',
  },
]

export default function ProductPage({ params }: Props) {
  const product = getProductBySlug(params.slug)
  if (!product) notFound()

  const isComingSoon = product.status === 'coming_soon'

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Product Hero */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* Image */}
          <div className="relative">
            <ImagePlaceholder aspectRatio="portrait" className="shadow-lg" />
            {isComingSoon && (
              <div className="absolute top-4 end-4 flex items-center gap-2 bg-ink/85 text-cream text-sm font-bold px-4 py-2 rounded-full backdrop-blur-sm">
                <Clock className="w-4 h-4" />
                قريباً
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5">
            {/* Category */}
            <span className="inline-block text-xs font-medium bg-rose-soft text-rose-deep px-3 py-1.5 rounded-full">
              {product.categoryAr}
            </span>

            {/* Name */}
            <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-snug">
              {product.nameAr}
            </h1>

            {/* Description */}
            <p className="text-muted-ink text-base leading-relaxed">
              {product.shortDescriptionAr}
            </p>

            {/* Coming soon notice */}
            {isComingSoon && (
              <div className="p-4 rounded-xl bg-gold-soft/10 border border-gold-soft/30">
                <p className="text-warning font-semibold text-sm mb-1">
                  منتج عناية مختار قريباً
                </p>
                <p className="text-muted-ink text-sm leading-relaxed">
                  كنحضرو لك هذا المنتج بمعايير أسيـل للجمال: شكل راقي، شرح
                  واضح، وتجربة طلب موثوقة داخل المغرب. ترقبي الإطلاق!
                </p>
              </div>
            )}

            {/* Trust row */}
            <div className="flex flex-wrap gap-3">
              {trustItems.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-1.5 text-xs text-muted-ink bg-blush-bg border border-border-soft px-3 py-1.5 rounded-full"
                  >
                    <Icon className="w-3.5 h-3.5 text-sage-trust" />
                    {item.label}
                  </div>
                )
              })}
            </div>

            {/* Offer selector */}
            <div className="pt-2">
              <OfferSelector product={product} />
            </div>
          </div>
        </div>

        {/* Ingredients placeholder */}
        <section className="mb-10 p-6 rounded-2xl bg-blush-bg border border-border-soft">
          <h2 className="text-ink font-bold text-lg mb-3">المكونات</h2>
          <p className="text-muted-ink text-sm leading-relaxed">
            مكونات المنتج ستضاف بعد اعتماد الملصق الرسمي. نلتزم بالشفافية
            الكاملة مع عميلاتنا قبل أي إطلاق.
          </p>
        </section>

        {/* Usage placeholder */}
        <section className="mb-10 p-6 rounded-2xl bg-blush-bg border border-border-soft">
          <h2 className="text-ink font-bold text-lg mb-3">إرشادات الاستخدام</h2>
          <p className="text-muted-ink text-sm leading-relaxed">
            إرشادات الاستخدام ستضاف قريباً مع تفاصيل المنتج الكاملة. سنقدم
            شرحاً واضحاً ومفصلاً بالعربية.
          </p>
        </section>

        {/* Before/After placeholder */}
        <section className="mb-10">
          <h2 className="text-ink font-bold text-lg mb-5">نتائج العناية</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-blush-bg border border-border-soft text-center">
              <p className="text-muted-ink text-sm font-medium mb-2">قبل</p>
              <ImagePlaceholder
                aspectRatio="square"
                label="قبل الاستخدام"
                className="max-w-[160px] mx-auto"
              />
            </div>
            <div className="p-5 rounded-2xl bg-blush-bg border border-border-soft text-center">
              <p className="text-muted-ink text-sm font-medium mb-2">بعد</p>
              <ImagePlaceholder
                aspectRatio="square"
                label="بعد الاستخدام"
                className="max-w-[160px] mx-auto"
              />
            </div>
          </div>
          <p className="text-muted-ink text-xs text-center mt-3">
            نتائج العناية تختلف حسب البشرة والانتظام.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-10 max-w-2xl">
          <h2 className="text-ink font-bold text-lg mb-5">أسئلة شائعة</h2>
          <div className="space-y-3">
            {productFaqs.map((faq, idx) => (
              <details
                key={idx}
                className="group rounded-xl border border-border-soft bg-blush-bg overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none select-none hover:bg-rose-soft/30 transition-colors">
                  <span className="text-ink font-semibold text-sm">
                    {faq.q}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-ink flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4">
                  <p className="text-muted-ink text-sm leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* Sticky mobile CTA — only for active products */}
      {!isComingSoon && (
        <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white border-t border-border-soft p-4 shadow-lg">
          <OfferSelector product={product} />
        </div>
      )}
    </>
  )
}
