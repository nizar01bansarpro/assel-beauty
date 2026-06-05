import Link from 'next/link'
import { Clock } from 'lucide-react'
import ImagePlaceholder from '@/components/ui/ImagePlaceholder'
import type { Product } from '@/content/products'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const isComingSoon = product.status === 'coming_soon'

  return (
    <div className="group rounded-2xl border border-border-soft bg-white overflow-hidden hover:shadow-md hover:shadow-rose-soft transition-all duration-300">
      {/* Image */}
      <div className="relative">
        <ImagePlaceholder aspectRatio="portrait" className="rounded-none" />
        {isComingSoon && (
          <div className="absolute top-3 end-3 flex items-center gap-1.5 bg-ink/80 text-cream text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm">
            <Clock className="w-3 h-3" />
            قريباً
          </div>
        )}
        <div className="absolute top-3 start-3 bg-rose-soft text-rose-deep text-xs font-medium px-2 py-1 rounded-full">
          {product.categoryAr}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <h3 className="text-ink font-bold text-base leading-snug group-hover:text-rose-deep transition-colors">
          {product.nameAr}
        </h3>
        <p className="text-muted-ink text-sm leading-relaxed line-clamp-2">
          {product.shortDescriptionAr}
        </p>

        {/* Price hint */}
        {!isComingSoon && (
          <p className="text-rose-deep font-semibold text-sm">
            من{' '}
            <span className="text-lg font-bold">
              {Math.min(...product.offers.map((o) => o.priceMad))}
            </span>{' '}
            درهم
          </p>
        )}

        {/* CTA */}
        {isComingSoon ? (
          <div className="w-full py-2.5 px-4 rounded-xl border-2 border-border-soft text-muted-ink text-center text-sm font-medium cursor-not-allowed select-none">
            قريباً
          </div>
        ) : (
          <Link
            href={`/products/${product.slug}`}
            className="block w-full py-2.5 px-4 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream text-center text-sm font-semibold transition-colors"
          >
            اختاري العرض
          </Link>
        )}
      </div>
    </div>
  )
}
