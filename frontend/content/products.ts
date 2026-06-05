export type ProductStatus = 'active' | 'coming_soon'

export interface ProductOffer {
  id: string
  labelAr: string
  quantity: number
  priceMad: number
  isPrimary: boolean
}

export interface Product {
  id: string
  slug: string
  status: ProductStatus
  nameAr: string
  nameEn: string
  shortDescriptionAr: string
  categoryAr: string
  offers: ProductOffer[]
}

export const products: Product[] = [
  {
    id: 'coming_soon_1',
    slug: 'coming-soon-1',
    status: 'coming_soon',
    nameAr: 'منتج عناية مختار قريباً',
    nameEn: 'Coming Soon Product 1',
    shortDescriptionAr:
      'كنحضرو لك اختيار جديد بمعايير أسيـل للجمال: شكل راقي، شرح واضح، وتجربة طلب موثوقة داخل المغرب.',
    categoryAr: 'العناية',
    offers: [
      {
        id: 'cs1_offer_1',
        labelAr: 'قطعة واحدة - تجربة',
        quantity: 1,
        priceMad: 199,
        isPrimary: false,
      },
      {
        id: 'cs1_offer_2',
        labelAr: 'قطعتان - قيمة أفضل',
        quantity: 2,
        priceMad: 279,
        isPrimary: false,
      },
      {
        id: 'cs1_offer_3',
        labelAr: 'ثلاث قطع - التوفير الأعلى',
        quantity: 3,
        priceMad: 349,
        isPrimary: true,
      },
    ],
  },
  {
    id: 'coming_soon_2',
    slug: 'coming-soon-2',
    status: 'coming_soon',
    nameAr: 'منتج تجميل مميز قريباً',
    nameEn: 'Coming Soon Product 2',
    shortDescriptionAr:
      'منتج جديد غادي يتضاف من بعد ما نعتمدو الصور، طريقة الاستعمال، والمعلومات المهمة.',
    categoryAr: 'التجميل',
    offers: [
      {
        id: 'cs2_offer_1',
        labelAr: 'قطعة واحدة - تجربة',
        quantity: 1,
        priceMad: 199,
        isPrimary: false,
      },
      {
        id: 'cs2_offer_2',
        labelAr: 'قطعتان - قيمة أفضل',
        quantity: 2,
        priceMad: 279,
        isPrimary: false,
      },
      {
        id: 'cs2_offer_3',
        labelAr: 'ثلاث قطع - التوفير الأعلى',
        quantity: 3,
        priceMad: 349,
        isPrimary: true,
      },
    ],
  },
  {
    id: 'coming_soon_3',
    slug: 'coming-soon-3',
    status: 'coming_soon',
    nameAr: 'اختيار جديد للجمال قريباً',
    nameEn: 'Coming Soon Product 3',
    shortDescriptionAr:
      'مساحة مخصصة لمنتج ثالث من اختيارات أسيـل للجمال.',
    categoryAr: 'العناية',
    offers: [
      {
        id: 'cs3_offer_1',
        labelAr: 'قطعة واحدة - تجربة',
        quantity: 1,
        priceMad: 199,
        isPrimary: false,
      },
      {
        id: 'cs3_offer_2',
        labelAr: 'قطعتان - قيمة أفضل',
        quantity: 2,
        priceMad: 279,
        isPrimary: false,
      },
      {
        id: 'cs3_offer_3',
        labelAr: 'ثلاث قطع - التوفير الأعلى',
        quantity: 3,
        priceMad: 349,
        isPrimary: true,
      },
    ],
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export function getActiveProducts(): Product[] {
  return products.filter((p) => p.status === 'active')
}

export function getComingSoonProducts(): Product[] {
  return products.filter((p) => p.status === 'coming_soon')
}
