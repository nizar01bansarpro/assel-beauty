import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Heart, ShieldCheck, Star, Sparkles } from 'lucide-react'
import ImagePlaceholder from '@/components/ui/ImagePlaceholder'
import TrustBadges from '@/components/ui/TrustBadges'

export const metadata: Metadata = {
  title: 'من نحن | أسيـل للجمال',
  description:
    'أسيـل للجمال — متجر عناية مغربي مبني على الثقة والشفافية. نختار لك أفضل منتجات العناية بمعايير عالية.',
}

const values = [
  {
    icon: ShieldCheck,
    title: 'الثقة أولاً',
    desc: 'الدفع عند الاستلام ومراجعة الطلب قبل الشحن ليست فقط خدمة — هي التزام.',
  },
  {
    icon: Star,
    title: 'الاختيار بعناية',
    desc: 'لا نضيف منتجاً للمتجر إلا بعد التحقق من جودته ومكوناته وملاءمته.',
  },
  {
    icon: Heart,
    title: 'للمرأة المغربية',
    desc: 'نفهم احتياجات بشرتك، ونتحدث لغتك، ونقدم شرحاً يناسب يومك.',
  },
  {
    icon: Sparkles,
    title: 'الشفافية دائماً',
    desc: 'مكونات واضحة، أسعار صريحة، ولا ادعاءات مبالغ فيها.',
  },
]

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-cream py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="inline-block text-xs font-medium bg-rose-soft text-rose-deep px-3 py-1.5 rounded-full">
                قصتنا
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold text-ink leading-snug">
                أسيـل للجمال —{' '}
                <span className="text-rose-deep">عناية مختارة</span> بثقة
                عربية
              </h1>
              <p className="text-muted-ink text-base sm:text-lg leading-relaxed">
                بدأنا أسيـل للجمال من إيمان بسيط: المرأة المغربية تستحق تجربة
                تسوق عناية واضحة، بلا تعقيد، وبثقة كاملة في ما تضعه على
                بشرتها.
              </p>
            </div>
            <div>
              <ImagePlaceholder
                aspectRatio="landscape"
                label="فريق أسيـل"
                className="shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl font-bold text-ink">لماذا أسيـل؟</h2>
          <p className="text-muted-ink text-base leading-relaxed">
            سوق العناية مليء بالمنتجات، لكن قليلاً منها يأتي مع شرح واضح
            بالعربية، وسعر شفاف، وتجربة شراء تناسب الواقع المغربي. قررنا أن
            نكون ذلك الخيار.
          </p>
          <p className="text-muted-ink text-base leading-relaxed">
            في أسيـل، كل منتج يمر بمرحلة اختيار دقيقة قبل ما يتضاف
            للمتجر. نتحقق من المكونات، نقرأ التجارب، ونسأل أنفسنا: هل
            نوصي بهذا لأختنا؟ لو الجواب نعم، يدخل المتجر.
          </p>
          <p className="text-muted-ink text-base leading-relaxed">
            الدفع عند الاستلام ليس فقط طريقة دفع — هو رسالة ثقة منا إليك.
            نحن نثق في اختياراتنا ونثق في رضاك.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-blush-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-ink text-center mb-10">
            قيمنا
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val) => {
              const Icon = val.icon
              return (
                <div
                  key={val.title}
                  className="p-5 rounded-2xl bg-white border border-border-soft text-center hover:shadow-sm transition-shadow"
                >
                  <div className="w-12 h-12 rounded-full bg-rose-soft flex items-center justify-center mx-auto mb-4">
                    <Icon
                      className="w-6 h-6 text-rose-deep"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3 className="text-ink font-bold text-base mb-2">
                    {val.title}
                  </h3>
                  <p className="text-muted-ink text-sm leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustBadges variant="grid" />
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-cream text-center">
        <div className="max-w-lg mx-auto px-4 sm:px-6 space-y-5">
          <h2 className="text-2xl font-bold text-ink">
            جربي أسيـل اليوم
          </h2>
          <p className="text-muted-ink text-base">
            اختيارات مختارة + دفع عند الاستلام + شحن داخل المغرب
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 py-4 px-8 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-bold text-base transition-colors shadow-lg shadow-rose-deep/25"
          >
            اكتشفي المنتجات
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </>
  )
}
