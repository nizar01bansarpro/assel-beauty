import { ShieldCheck, Truck, ClipboardCheck, BookOpen, Sparkles } from 'lucide-react'

const badges = [
  {
    icon: ShieldCheck,
    label: 'الدفع عند الاستلام',
    desc: 'تدفع فقط لما يوصل الطلب',
  },
  {
    icon: Truck,
    label: 'توصيل داخل المغرب',
    desc: 'لجميع المدن المغربية',
  },
  {
    icon: ClipboardCheck,
    label: 'مراجعة الطلب قبل الشحن',
    desc: 'نتواصل معك قبل التأكيد',
  },
  {
    icon: BookOpen,
    label: 'إرشادات استخدام واضحة',
    desc: 'شرح مفصل مع كل منتج',
  },
  {
    icon: Sparkles,
    label: 'اختيار بعناية',
    desc: 'منتجات مختارة بمعايير أسيـل',
  },
]

interface TrustBadgesProps {
  variant?: 'row' | 'grid'
  className?: string
}

export default function TrustBadges({
  variant = 'row',
  className = '',
}: TrustBadgesProps) {
  if (variant === 'grid') {
    return (
      <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 ${className}`}>
        {badges.map((badge) => {
          const Icon = badge.icon
          return (
            <div
              key={badge.label}
              className="flex flex-col items-center text-center gap-2 p-4 rounded-xl bg-blush-bg border border-border-soft"
            >
              <div className="w-10 h-10 rounded-full bg-rose-soft flex items-center justify-center">
                <Icon className="w-5 h-5 text-rose-deep" strokeWidth={1.5} />
              </div>
              <p className="text-ink font-semibold text-sm">{badge.label}</p>
              <p className="text-muted-ink text-xs">{badge.desc}</p>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div
      className={`flex flex-wrap justify-center gap-4 sm:gap-6 ${className}`}
    >
      {badges.map((badge) => {
        const Icon = badge.icon
        return (
          <div
            key={badge.label}
            className="flex items-center gap-2 text-sm text-muted-ink"
          >
            <Icon className="w-4 h-4 text-sage-trust flex-shrink-0" strokeWidth={1.5} />
            <span className="font-medium text-ink">{badge.label}</span>
          </div>
        )
      })}
    </div>
  )
}
