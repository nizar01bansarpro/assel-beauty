import type { Metadata } from 'next'
import { IBM_Plex_Sans_Arabic } from 'next/font/google'
import './globals.css'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import CartDrawer from '@/components/cart/CartDrawer'
import PixelScripts from '@/components/layout/PixelScripts'
import UtmCapture from '@/components/layout/UtmCapture'

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
  preload: true,
})

export const metadata: Metadata = {
  title: 'أسيـل للجمال | Assel Beauty',
  description:
    'اختيارات عناية مختارة بمعايير أسيـل للجمال. دفع عند الاستلام، توصيل داخل المغرب، وتجربة طلب عربية واضحة.',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://assel.shop'
  ),
  openGraph: {
    title: 'أسيـل للجمال | Assel Beauty',
    description:
      'اختيارات عناية مختارة بمعايير أسيـل للجمال. دفع عند الاستلام داخل المغرب.',
    locale: 'ar_MA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'أسيـل للجمال | Assel Beauty',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar-MA" dir="rtl" className={ibmPlexArabic.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={ibmPlexArabic.className}>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <CartDrawer />
        <UtmCapture />
        <PixelScripts />
      </body>
    </html>
  )
}
