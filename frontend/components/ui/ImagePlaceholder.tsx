import { cn } from '@/lib/utils'

interface ImagePlaceholderProps {
  className?: string
  label?: string
  aspectRatio?: 'square' | 'portrait' | 'landscape'
}

export default function ImagePlaceholder({
  className,
  label = 'صورة المنتج',
  aspectRatio = 'portrait',
}: ImagePlaceholderProps) {
  const aspectClass = {
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
  }[aspectRatio]

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl',
        aspectClass,
        className
      )}
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blush-bg via-rose-soft/40 to-cream" />

      {/* Decorative circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-rose-soft/50 blur-2xl" />
      <div className="absolute bottom-1/4 right-1/4 w-24 h-24 rounded-full bg-gold-soft/20 blur-xl" />

      {/* Product silhouette */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <svg
          width="64"
          height="80"
          viewBox="0 0 64 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="opacity-30"
          aria-hidden="true"
        >
          <rect x="20" y="0" width="24" height="8" rx="4" fill="#8F3D55" />
          <rect x="14" y="8" width="36" height="60" rx="8" fill="#C66B85" />
          <rect x="20" y="24" width="24" height="2" rx="1" fill="#F7DDE6" />
          <rect x="20" y="30" width="18" height="2" rx="1" fill="#F7DDE6" />
          <rect x="20" y="36" width="20" height="2" rx="1" fill="#F7DDE6" />
          <circle cx="32" cy="55" r="6" fill="#F7DDE6" opacity="0.6" />
        </svg>

        <span className="text-rose-deep/60 text-xs font-medium bg-white/60 px-3 py-1 rounded-full">
          {label}
        </span>
      </div>
    </div>
  )
}
