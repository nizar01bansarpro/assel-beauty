'use client'

import { useState, useEffect } from 'react'
import { X, Trash2, ShieldCheck, Clock } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'
import { products } from '@/content/products'
import { track } from '@/lib/tracking'
import CheckoutModal from '@/components/checkout/CheckoutModal'

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, totalMad } = useCartStore()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const total = totalMad()

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  function handleCheckout() {
    track('InitiateCheckout', {
      currency: 'MAD',
      value: total,
      num_items: items.reduce((s, i) => s + i.quantity, 0),
      content_ids: items.map((i) => i.productId),
    })
    setCheckoutOpen(true)
  }

  // Cross-sell: products not already in cart (max 2)
  const cartProductIds = new Set(items.map((i) => i.productId))
  const crossSells = products.filter((p) => !cartProductIds.has(p.id)).slice(0, 2)

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer — slides from right (logical end) in RTL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="سلة الطلبات"
        className="fixed inset-y-0 end-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-soft">
          <div className="flex items-center gap-2 text-sage-trust text-sm font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>الدفع عند الاستلام</span>
          </div>
          <h2 className="text-ink font-bold text-lg">سلة الطلبات</h2>
          <button
            onClick={closeCart}
            className="p-2 rounded-full hover:bg-rose-soft transition-colors"
            aria-label="إغلاق السلة"
          >
            <X className="w-5 h-5 text-ink" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-rose-soft flex items-center justify-center">
                <ShieldCheck className="w-8 h-8 text-rose-deep/40" />
              </div>
              <p className="text-muted-ink text-base">السلة فارغة</p>
              <p className="text-muted-ink text-sm">
                اختاري منتجاً للبدء
              </p>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Cart items */}
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex items-start gap-3 p-3 rounded-xl bg-blush-bg border border-border-soft"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-ink font-semibold text-sm leading-snug">
                          {item.nameAr}
                        </p>
                        <p className="text-muted-ink text-xs mt-0.5">
                          {item.offerLabelAr}
                        </p>
                        {item.isUpsell && (
                          <span className="inline-block mt-1 text-xs bg-gold-soft/20 text-warning px-2 py-0.5 rounded-full border border-gold-soft/30">
                            إضافة ذكية
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.cartItemId)}
                        className="p-1.5 rounded-lg hover:bg-danger/10 transition-colors flex-shrink-0"
                        aria-label="حذف من السلة"
                      >
                        <Trash2 className="w-4 h-4 text-danger/60 hover:text-danger" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-rose-deep font-bold text-base">
                        {item.totalPriceMad} درهم
                      </p>
                      <p className="text-muted-ink text-xs">
                        الكمية: {item.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Cross-sells */}
              {crossSells.length > 0 && (
                <div className="mt-6">
                  <p className="text-muted-ink text-sm font-semibold mb-3">
                    منتجات مقترحة
                  </p>
                  <div className="space-y-2">
                    {crossSells.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border-soft bg-white"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-ink font-medium text-sm truncate">
                            {p.nameAr}
                          </p>
                          <p className="text-muted-ink text-xs">
                            {p.categoryAr}
                          </p>
                        </div>
                        {p.status === 'coming_soon' ? (
                          <span className="flex items-center gap-1 text-muted-ink text-xs border border-border-soft px-2 py-1 rounded-lg">
                            <Clock className="w-3 h-3" />
                            قريباً
                          </span>
                        ) : (
                          <button
                            className="text-rose-deep text-xs font-semibold border border-rose-primary px-3 py-1.5 rounded-lg hover:bg-rose-soft transition-colors"
                            onClick={() => {
                              const primaryOffer =
                                p.offers.find((o) => o.isPrimary) ?? p.offers[0]
                              useCartStore.getState().addOffer({
                                productId: p.id,
                                slug: p.slug,
                                nameAr: p.nameAr,
                                offerId: primaryOffer.id,
                                offerLabelAr: primaryOffer.labelAr,
                                quantity: primaryOffer.quantity,
                                unitPriceMad: Math.round(
                                  primaryOffer.priceMad / primaryOffer.quantity
                                ),
                                totalPriceMad: primaryOffer.priceMad,
                              })
                            }}
                          >
                            أضيفي
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border-soft p-5 space-y-3 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-rose-deep font-bold text-xl">
                {total} درهم
              </span>
              <span className="text-ink font-semibold text-base">
                المجموع
              </span>
            </div>
            <p className="text-sage-trust text-xs text-center">
              لا يوجد دفع إلكتروني — الدفع عند الاستلام فقط
            </p>
            <button
              onClick={handleCheckout}
              className="w-full py-4 px-6 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-bold text-base transition-colors shadow-lg shadow-rose-deep/25 active:scale-[0.98]"
            >
              أكملي الطلب بالدفع عند الاستلام
            </button>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          onClose={() => setCheckoutOpen(false)}
          onSuccess={() => {
            setCheckoutOpen(false)
            closeCart()
          }}
        />
      )}
    </>
  )
}
