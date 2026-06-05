import Link from 'next/link'
import { ShieldCheck, Truck } from 'lucide-react'

const mainLinks = [
  { href: '/', label: 'الرئيسية' },
  { href: '/collections', label: 'المنتجات' },
  { href: '/about', label: 'من نحن' },
  { href: '/contact', label: 'تواصل معنا' },
]

const policyLinks = [
  { href: '/returns', label: 'سياسة الاستبدال' },
  { href: '/privacy', label: 'سياسة الخصوصية' },
  { href: '/terms', label: 'شروط الاستخدام' },
]

export default function SiteFooter() {
  const tiktokUrl = process.env.NEXT_PUBLIC_TIKTOK_URL ?? '#'
  const snapUrl = process.env.NEXT_PUBLIC_SNAPCHAT_URL ?? '#'
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? '#'

  return (
    <footer className="bg-ink text-cream/80 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust badges */}
        <div className="flex flex-wrap justify-center gap-6 mb-10 pb-10 border-b border-cream/10">
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="w-5 h-5 text-gold-soft flex-shrink-0" />
            <span>الدفع عند الاستلام</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Truck className="w-5 h-5 text-gold-soft flex-shrink-0" />
            <span>توصيل داخل المغرب</span>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div className="sm:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-rose-deep flex items-center justify-center flex-shrink-0">
                <span className="text-cream font-bold text-sm">AS</span>
              </div>
              <div>
                <p className="font-bold text-cream text-base leading-tight">
                  أسيـل للجمال
                </p>
                <p className="text-cream/50 text-xs">Assel Beauty</p>
              </div>
            </div>
            <p className="text-sm text-cream/60 leading-relaxed">
              اختيارات عناية مختارة، دفع عند الاستلام، وتجربة طلب عربية داخل
              المغرب.
            </p>
          </div>

          {/* Main links */}
          <div>
            <h3 className="text-cream font-semibold text-sm mb-4">
              التنقل
            </h3>
            <ul className="space-y-2">
              {mainLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/60 hover:text-cream transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policy links */}
          <div>
            <h3 className="text-cream font-semibold text-sm mb-4">
              السياسات
            </h3>
            <ul className="space-y-2">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/60 hover:text-cream transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Social + Bottom */}
        <div className="border-t border-cream/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-cream/40">
            © {new Date().getFullYear()} أسيـل للجمال | Assel Beauty
          </p>
          <div className="flex items-center gap-4">
            {tiktokUrl !== '#' && (
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/60 hover:text-cream text-sm transition-colors"
                aria-label="TikTok"
              >
                TikTok
              </a>
            )}
            {snapUrl !== '#' && (
              <a
                href={snapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/60 hover:text-cream text-sm transition-colors"
                aria-label="Snapchat"
              >
                Snapchat
              </a>
            )}
            {instagramUrl !== '#' && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/60 hover:text-cream text-sm transition-colors"
                aria-label="Instagram"
              >
                Instagram
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
