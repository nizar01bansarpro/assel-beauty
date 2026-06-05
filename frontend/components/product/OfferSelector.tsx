'use client'

import { useState } from 'react'
import { Check, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Product, ProductOffer } from '@/content/products'
import { useCartStore } from '@/lib/store/cart'
import { track } from '@/lib/tracking'

interface OfferSelectorProps {
  product: Product
  onAddToCart?: () => void
}

export default function OfferSelector({
  product,
  onAddToCart,
}: OfferSelectorProps) {
  const primaryOffer = product.offers.find((o) => o.isPrimary) ?? product.offers[0]
  const [selectedOffer, setSelectedOffer] = useState<ProductOffer>(primaryOffer)
  const { addOffer, openCart } = useCartStore()

  const isComingSoon = product.status === 'coming_soon'

  function handleAddToCart() {
    if (isComingSoon) return

    addOffer({
      productId: product.id,
      slug: product.slug,
      nameAr: product.nameAr,
      offerId: selectedOffer.id,
      offerLabelAr: selectedOffer.labelAr,
      quantity: selectedOffer.quantity,
      unitPriceMad: Math.round(selectedOffer.priceMad / selectedOffer.quantity),
      totalPriceMad: selectedOffer.priceMad,
    })

    track('AddToCart', {
      content_ids: [product.id],
      content_name: product.nameAr,
      currency: 'MAD',
      value: selectedOffer.priceMad,
      num_items: selectedOffer.quantity,
    })

    openCart()
    onAddToCart?.()
  }

  return (
    <div className="space-y-4">
      <p className="text-ink font-semibold text-sm">اختاري العرض المناسب</p>

      <div className="space-y-3">
        {product.offers.map((offer) => {
          const isSelected = selectedOffer.id === offer.id
          const pricePerPiece = Math.round(offer.priceMad / offer.quantity)

          return (
            <button
              key={offer.id}
              onClick={() => !isComingSoon && setSelectedOffer(offer)}
              disabled={isComingSoon}
              className={cn(
                'w-full text-right rounded-xl border-2 p-4 transition-all duration-200',
                isComingSoon
                  ? 'opacity-50 cursor-not-allowed border-border-soft bg-blush-bg'
                  : isSelected
                  ? 'border-rose-deep bg-rose-soft/30 shadow-sm'
                  : 'border-border-soft bg-white hover:border-rose-primary hover:bg-blush-bg cursor-pointer'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {/* Price */}
                  <div className="text-left">
                    <span className="text-rose-deep font-bold text-xl">
                      {offer.priceMad}
                    </span>
                    <span className="text-muted-ink text-sm mr-1">درهم</span>
                    {offer.quantity > 1 && (
                      <p className="text-muted-ink text-xs">
                        {pricePerPiece} درهم / قطعة
                      </p>
                    )}
                  </div>

                  {/* Best value badge */}
                  {offer.isPrimary && (
                    <span className="flex items-center gap-1 bg-gold-soft/20 text-warning text-xs font-semibold px-2 py-0.5 rounded-full border border-gold-soft/40">
                      <Star className="w-3 h-3 fill-current" />
                      أفضل قيمة
                    </span>
                  )}
                </div>

                {/* Label + check */}
                <div className="flex items-center gap-2">
                  <span className="text-ink font-medium text-sm">
                    {offer.labelAr}
                  </span>
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                      isSelected
                        ? 'bg-rose-deep border-rose-deep'
                        : 'border-border-soft'
                    )}
                  >
                    {isSelected && (
                      <Check className="w-3 h-3 text-cream" strokeWidth={3} />
                    )}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* CTA */}
      {isComingSoon ? (
        <div className="w-full py-4 px-6 rounded-xl bg-border-soft text-muted-ink text-center font-semibold cursor-not-allowed select-none">
          قريباً — ترقبي المنتج
        </div>
      ) : (
        <button
          onClick={handleAddToCart}
          className="w-full py-4 px-6 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-bold text-base transition-colors shadow-md shadow-rose-deep/20 active:scale-[0.98]"
        >
          أضيفي للسلة — {selectedOffer.priceMad} درهم
        </button>
      )}
    </div>
  )
}
