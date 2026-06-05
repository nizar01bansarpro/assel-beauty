'use client'

import Link from 'next/link'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useCartStore } from '@/lib/store/cart'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/', label: 'الرئيسية' },
  { href: '/collections', label: 'المنتجات' },
  { href: '/about', label: 'من نحن' },
  { href: '/contact', label: 'تواصل معنا' },
]

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { openCart, itemCount } = useCartStore()
  const count = itemCount()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-200',
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-border-soft'
          : 'bg-white border-b border-border-soft'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Cart button — left side in RTL (logical end) */}
          <div className="flex items-center gap-3">
            <button
              onClick={openCart}
              aria-label="سلة الطلبات"
              className="relative p-2 rounded-full hover:bg-rose-soft transition-colors"
            >
              <ShoppingBag
                className="w-6 h-6 text-rose-deep"
                strokeWidth={1.5}
              />
              {count > 0 && (
                <span className="absolute -top-0.5 -left-0.5 bg-rose-deep text-cream text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-rose-soft transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            >
              {mobileOpen ? (
                <X className="w-6 h-6 text-ink" />
              ) : (
                <Menu className="w-6 h-6 text-ink" />
              )}
            </button>
          </div>

          {/* Desktop nav — center */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-ink hover:text-rose-deep text-sm font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Logo — right side in RTL (logical start) */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-ink font-bold text-base leading-tight">
                أسيـل للجمال
              </span>
              <span className="text-muted-ink text-xs leading-tight">
                Assel Beauty
              </span>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-rose-deep flex items-center justify-center flex-shrink-0">
              <span className="text-cream font-bold text-sm md:text-base tracking-wide">
                AS
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-border-soft animate-fade-in">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-ink hover:text-rose-deep text-base font-medium py-2 px-3 rounded-lg hover:bg-rose-soft transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
