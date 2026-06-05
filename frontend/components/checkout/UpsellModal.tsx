'use client'

import { useEffect, useState, useRef } from 'react'
import { X, Sparkles, Clock } from 'lucide-react'
import { products } from '@/content/products'
import { useCartStore } from '@/lib/store/cart'
import { track } from '@/lib/tracking'

interface UpsellModalProps {
  orderId: string
  cartProductIds: string[]
  onAccept: () => void
  onDecline: () => void
}

const UPSELL_PRICE = 99
const TIMER_SECONDS = 15

export default function UpsellModal({
  orderId,
  cartProductIds,
  onAccept,
  onDecline,
}: UpsellModalProps) {
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Find eligible upsell product (not already in cart, coming soon still eligible for upsell display)
  const cartSet = new Set(cartProductIds)
  const upsellProduct = products.find((p) => !cartSet.has(p.id))

  useEffect(() => {
    if (!upsellProduct) {
      onDecline()
      return
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          onDecline()
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [upsellProduct, onDecline])

  if (!upsellProduct) return null

  async function handleAccept() {
    if (loading) return
    setLoading(true)
    setError(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''
      const res = await fetch(`${apiUrl}/api/v1/orders/${orderId}/upsell`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offer_id: 'checkout_upsell_99',
        }),
      })

      if (!res.ok) throw new Error('upsell failed')

      // Add upsell item to cart state for reference
      useCartStore.getState().addUpsell({
        productId: upsellProduct!.id,
        slug: upsellProduct!.slug,
        nameAr: upsellProduct!.nameAr,
        offerId: 'upsell',
        offerLabelAr: 'إضافة ذكية',
        quantity: 1,
        unitPriceMad: UPSELL_PRICE,
        totalPriceMad: UPSELL_PRICE,
      })

      track('UpsellAccepted', {
        content_ids: [upsellProduct!.id],
        content_name: upsellProduct!.nameAr,
        currency: 'MAD',
        value: UPSELL_PRICE,
        order_id: orderId,
      })

      if (timerRef.current) clearInterval(timerRef.current)
      onAccept()
    } catch {
      setError('تعذر إضافة المنتج. يمكنك إكمال الطلب.')
      setLoading(false)
    }
  }

  const progressPercent = (timeLeft / TIMER_SECONDS) * 100

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm animate-fade-in" />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="عرض إضافي"
        className="fixed inset-x-4 bottom-4 z-[70] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-in-up"
      >
        {/* Timer progress bar */}
        <div className="h-1 bg-border-soft">
          <div
            className="h-full bg-rose-deep transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Close + timer */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onDecline}
              className="p-1.5 rounded-full hover:bg-rose-soft transition-colors"
              aria-label="تخطي العرض"
            >
              <X className="w-4 h-4 text-muted-ink" />
            </button>
            <div className="flex items-center gap-1.5 text-muted-ink text-xs">
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}ث</span>
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-5">
            <div className="inline-flex items-center gap-2 bg-gold-soft/20 text-warning text-xs font-semibold px-3 py-1.5 rounded-full border border-gold-soft/40 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              إضافة ذكية قبل تجهيز طلبك
            </div>
            <h3 className="text-ink font-bold text-lg leading-snug mb-2">
              {upsellProduct.nameAr}
            </h3>
            <p className="text-muted-ink text-sm leading-relaxed">
              أضيفي منتج مكمل بسعر خاص{' '}
              <span className="text-rose-deep font-bold">{UPSELL_PRICE} درهم</span>{' '}
              فقط. العرض كيبان غير هنا ومتاح قبل ما نجهزو الطلب.
            </p>
          </div>

          {/* Price */}
          <div className="flex items-center justify-center gap-2 mb-5 p-3 rounded-xl bg-rose-soft/30 border border-rose-soft">
            <span className="text-rose-deep font-bold text-2xl">
              {UPSELL_PRICE}
            </span>
            <span className="text-rose-deep text-base font-medium">درهم</span>
            <span className="text-muted-ink text-xs">— سعر خاص للإضافة عند الطلب</span>
          </div>

          {error && (
            <p className="text-danger text-sm text-center mb-3">{error}</p>
          )}

          {/* Actions */}
          <div className="space-y-2">
            <button
              onClick={handleAccept}
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-rose-deep hover:bg-rose-primary disabled:opacity-60 disabled:cursor-not-allowed text-cream font-bold text-base transition-colors shadow-md shadow-rose-deep/20 active:scale-[0.98]"
            >
              {loading ? 'جاري الإضافة...' : `أضيفيها للطلب — ${UPSELL_PRICE} درهم`}
            </button>
            <button
              onClick={onDecline}
              disabled={loading}
              className="w-full py-3 px-6 rounded-xl text-muted-ink text-sm font-medium hover:bg-blush-bg transition-colors"
            >
              لا، إكمال الطلب بدون إضافة
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
