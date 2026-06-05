'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, MessageCircle, ArrowLeft } from 'lucide-react'
import { trackPurchaseOnce } from '@/lib/tracking'

function ThankYouContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order') ?? ''
  const whatsappUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_URL ?? 'https://wa.me/212000000000'

  useEffect(() => {
    if (!orderId) return
    // Fire purchase pixel only once — deduped by sessionStorage
    // Value is best-effort; order total was already fired in CheckoutModal
    trackPurchaseOnce(orderId, {
      currency: 'MAD',
      order_id: orderId,
    })
  }, [orderId])

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Success icon */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-success" />
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            تم استلام طلبك بنجاح
          </h1>
          {orderId && (
            <p className="text-muted-ink text-sm">
              رقم الطلب:{' '}
              <span
                className="text-ink font-mono font-semibold"
                dir="ltr"
              >
                {orderId}
              </span>
            </p>
          )}
        </div>

        {/* Message */}
        <div className="p-5 rounded-2xl bg-sage-trust/10 border border-sage-trust/20">
          <p className="text-sage-trust font-semibold text-sm leading-relaxed">
            فريق أسيـل للجمال سيتواصل معك لتأكيد الطلب قبل الشحن.
          </p>
        </div>

        {/* Next steps */}
        <div className="text-right space-y-3 p-5 rounded-2xl bg-blush-bg border border-border-soft">
          <h2 className="text-ink font-bold text-sm">الخطوات التالية:</h2>
          <ul className="space-y-2 text-sm text-muted-ink">
            <li className="flex items-start gap-2">
              <span className="text-rose-deep font-bold flex-shrink-0">
                ١.
              </span>
              سنتصل بك لتأكيد الطلب والعنوان
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-deep font-bold flex-shrink-0">
                ٢.
              </span>
              يُجهَّز الطلب ويُشحن داخل المغرب
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-deep font-bold flex-shrink-0">
                ٣.
              </span>
              تستقبلين الطلب وتدفعين عند الاستلام
            </li>
          </ul>
        </div>

        {/* WhatsApp CTA */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-success hover:bg-success/90 text-white font-bold text-base transition-colors shadow-md shadow-success/20"
        >
          <MessageCircle className="w-5 h-5" />
          تواصلي معنا عبر واتساب
        </a>

        {/* Continue shopping */}
        <Link
          href="/collections"
          className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl border-2 border-border-soft text-muted-ink hover:border-rose-primary hover:text-rose-deep font-semibold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          تصفح المزيد من المنتجات
        </Link>
      </div>
    </div>
  )
}

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-rose-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ThankYouContent />
    </Suspense>
  )
}
