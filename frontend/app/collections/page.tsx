import type { Metadata } from 'next'
import { Sparkles } from 'lucide-react'
import ProductCard from '@/components/product/ProductCard'
import TrustBadges from '@/components/ui/TrustBadges'
import { products, getComingSoonProducts, getActiveProducts } from '@/content/products'

export const metadata: Metadata = {
  title: 'المنتجات | أسيـل للجمال',
  description: 'اكتشفي مجموعة أسيـل للجمال — منتجات عناية مختارة بمعايير عالية، دفع عند الاستلام داخل المغرب.',
}

export default function CollectionsPage() {
  const activeProducts = getActiveProducts()
  const comingSoonProducts = getComingSoonProducts()

  return (
    <>
      {/* Header */}
      <section className="bg-cream py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-ink mb-4">
            المنتجات المختارة
          </h1>
          <p className="text-muted-ink text-base sm:text-lg max-w-xl mx-auto">
            كل منتج في أسيـل مختار بعناية، مع شرح واضح وتجربة طلب موثوقة داخل المغرب.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Active products */}
        {activeProducts.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-ink mb-6">متاح الآن</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Coming soon products */}
        {comingSoonProducts.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-gold-soft" />
              <h2 className="text-xl font-bold text-ink">قريباً</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {comingSoonProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {products.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-ink text-lg">المنتجات ستُضاف قريباً</p>
          </div>
        )}

        {/* Trust badges */}
        <div className="border-t border-border-soft pt-10">
          <TrustBadges variant="grid" />
        </div>
      </div>
    </>
  )
}
