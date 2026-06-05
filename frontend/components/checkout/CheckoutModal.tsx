'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, ShieldCheck, Lock, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'
import { validateMoroccanPhone, normalizeMoroccanPhone } from '@/lib/phone'
import { trackPurchaseOnce } from '@/lib/tracking'
import { getUtms } from '@/lib/utm'
import UpsellModal from './UpsellModal'

const checkoutSchema = z.object({
  name: z
    .string()
    .min(2, 'اكتبي اسمك بشكل واضح.')
    .max(80, 'الاسم طويل جداً.'),
  phone: z
    .string()
    .min(1, 'اكتبي رقم جوال مغربي صحيح.')
    .refine((v) => validateMoroccanPhone(v), {
      message: 'اكتبي رقم جوال مغربي صحيح.',
    }),
})

type CheckoutFormValues = z.infer<typeof checkoutSchema>

interface CheckoutModalProps {
  onClose: () => void
  onSuccess: () => void
}

interface CreatedOrder {
  order_id: string
  public_order_id: string
  event_id: string
  total_mad: number
  is_test: boolean
  upsell: {
    eligible: boolean
    price_mad?: number
    expires_in_seconds?: number
  }
}

export default function CheckoutModal({ onClose, onSuccess }: CheckoutModalProps) {
  const router = useRouter()
  const { items, totalMad, clearCart } = useCartStore()
  const total = totalMad()

  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null)
  const [showUpsell, setShowUpsell] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
  })

  async function onSubmit(values: CheckoutFormValues) {
    setSubmitting(true)
    setServerError(null)

    try {
      const phone = normalizeMoroccanPhone(values.phone)
      const utms = getUtms()
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ''

      const eventId = crypto.randomUUID()

      const payload = {
        customer: {
          name: values.name.trim(),
          phone,
        },
        cart: {
          items: items
            .filter((i) => !i.isUpsell)
            .map((i) => ({
              product_id: i.productId,
              offer_id: i.offerId,
              quantity: i.quantity,
            })),
        },
        tracking: {
          event_id: eventId,
          fbp: utms['_fbp'] ?? undefined,
          fbc: utms['_fbc'] ?? utms['fbclid'] ?? undefined,
          ttclid: utms['ttclid'] ?? undefined,
          ttp: utms['_ttp'] ?? undefined,
          snap_click_id: utms['ScCid'] ?? undefined,
          utm_source: utms['utm_source'] ?? undefined,
          utm_medium: utms['utm_medium'] ?? undefined,
          utm_campaign: utms['utm_campaign'] ?? undefined,
          utm_content: utms['utm_content'] ?? undefined,
          utm_term: utms['utm_term'] ?? undefined,
          landing_page: typeof window !== 'undefined' ? window.location.href : undefined,
          referrer: typeof window !== 'undefined' ? document.referrer : undefined,
        },
      }

      const res = await fetch(`${apiUrl}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string }
        throw new Error(body.message ?? 'order creation failed')
      }

      const order = (await res.json()) as CreatedOrder
      setCreatedOrder(order)

      if (order.upsell?.eligible) {
        setShowUpsell(true)
      } else {
        finalizePurchase(order)
      }
    } catch {
      setServerError(
        'تعذر تأكيد الطلب حالياً. تواصلي معنا لمساعدتك.'
      )
      setSubmitting(false)
    }
  }

  function finalizePurchase(order: CreatedOrder) {
    if (!order.is_test) {
      trackPurchaseOnce(order.public_order_id, {
        eventId: order.event_id,
        currency: 'MAD',
        value: order.total_mad,
        num_items: items.reduce((s, i) => s + i.quantity, 0),
        content_ids: items.map((i) => i.productId),
      })
    }

    clearCart()
    onSuccess()
    router.push(`/thank-you?order=${encodeURIComponent(order.public_order_id)}`)
  }

  function handleUpsellAccept() {
    if (!createdOrder) return
    setShowUpsell(false)
    finalizePurchase(createdOrder)
  }

  function handleUpsellDecline() {
    if (!createdOrder) return
    setShowUpsell(false)
    finalizePurchase(createdOrder)
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  if (showUpsell && createdOrder) {
    return (
      <UpsellModal
        orderId={createdOrder.order_id}
        cartProductIds={items.map((i) => i.productId)}
        onAccept={handleUpsellAccept}
        onDecline={handleUpsellDecline}
      />
    )
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal — full screen on mobile, centered on desktop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="تأكيد الطلب"
        className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[95vh] overflow-y-auto animate-slide-in-up">
          {/* Handle bar (mobile) */}
          <div className="flex justify-center pt-3 pb-1 sm:hidden">
            <div className="w-10 h-1 rounded-full bg-border-soft" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-soft">
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-rose-soft transition-colors"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5 text-ink" />
            </button>
            <h2 className="text-ink font-bold text-lg">تأكيد الطلب</h2>
            <div className="w-9" />
          </div>

          <div className="px-6 py-5 space-y-5">
            {/* Order summary */}
            <div className="rounded-xl bg-blush-bg border border-border-soft p-4 space-y-2">
              <h3 className="text-ink font-semibold text-sm mb-3">
                ملخص الطلب
              </h3>
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-rose-deep font-bold">
                    {item.totalPriceMad} درهم
                  </span>
                  <span className="text-muted-ink flex-1 text-end">
                    {item.nameAr} — {item.offerLabelAr}
                  </span>
                </div>
              ))}
              <div className="border-t border-border-soft pt-2 flex items-center justify-between">
                <span className="text-rose-deep font-bold text-lg">
                  {total} درهم
                </span>
                <span className="text-ink font-semibold text-sm">المجموع</span>
              </div>
            </div>

            {/* COD reassurance */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-sage-trust/10 border border-sage-trust/20">
              <ShieldCheck className="w-5 h-5 text-sage-trust flex-shrink-0 mt-0.5" />
              <p className="text-sage-trust text-sm leading-relaxed">
                طلبك بالدفع عند الاستلام، وسنتواصل للتأكيد قبل الشحن.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {/* Name field */}
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-ink font-semibold text-sm mb-1.5"
                >
                  الاسم
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  placeholder="مثال: فاطمة الزهراء"
                  className="w-full px-4 py-3 rounded-xl border-2 border-border-soft bg-white text-ink placeholder:text-muted-ink/50 focus:outline-none focus:border-rose-primary transition-colors text-sm"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="flex items-center gap-1.5 mt-1.5 text-danger text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Phone field */}
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-ink font-semibold text-sm mb-1.5"
                >
                  رقم الجوال
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  dir="ltr"
                  placeholder="06XXXXXXXX أو 07XXXXXXXX"
                  className="w-full px-4 py-3 rounded-xl border-2 border-border-soft bg-white text-ink placeholder:text-muted-ink/50 focus:outline-none focus:border-rose-primary transition-colors text-sm text-left"
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className="flex items-center gap-1.5 mt-1.5 text-danger text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {errors.phone.message}
                  </p>
                )}
                <p className="mt-1.5 text-muted-ink text-xs">
                  نستخدم الرقم لتأكيد الطلب فقط.
                </p>
              </div>

              {/* Trust microcopy */}
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-muted-ink text-xs">
                  <Lock className="w-3.5 h-3.5 text-sage-trust flex-shrink-0" />
                  لا يوجد دفع إلكتروني الآن.
                </p>
                <p className="text-muted-ink text-xs text-center">
                  عروض الدفعة الحالية متاحة للطلبات المؤكدة اليوم.
                </p>
                <p className="text-muted-ink text-xs text-center">
                  عميلاتنا يفضّلن الدفع عند الاستلام ومراجعة الطلب قبل الشحن.
                </p>
              </div>

              {/* Server error */}
              {serverError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-danger/10 border border-danger/20">
                  <AlertCircle className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
                  <p className="text-danger text-sm">{serverError}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-xl bg-rose-deep hover:bg-rose-primary disabled:opacity-60 disabled:cursor-not-allowed text-cream font-bold text-base transition-colors shadow-lg shadow-rose-deep/25 active:scale-[0.98]"
              >
                {submitting ? 'جاري التأكيد...' : 'تأكيد الطلب الآن'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
