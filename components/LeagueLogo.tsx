'use client'

import { cn } from '@/lib/utils'

interface LeagueLogoProps {
  className?: string
  alt?: string
  width?: number
  height?: number
}

export function LeagueLogo({ className, alt = 'FTCL-2', width, height }: LeagueLogoProps) {
  return (
    <div className={cn('inline-flex items-center justify-center', className)}>
      <img
        src="/logo.png"
        alt={alt}
        width={width}
        height={height}
        className={cn(
          'object-contain transition-all duration-300 ease-apple',
          'bg-gradient-to-r from-purple-600 via-purple-400 to-pink-500',
          'bg-clip-[text] fill-transparent',
          'filter drop-shadow-[0_4px_12px_rgba(139,92,246,0.4)]',
          'hover:drop-shadow-[0_8px_24px_rgba(236,72,153,0.5)]'
        )}
        style={{
          // Apply gradient mask for white logos
          maskImage: 'url("/logo.png")',
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskImage: 'url("/logo.png")',
          WebkitMaskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          backgroundImage: 'linear-gradient(135deg, #a855f7 0%, #c084fc 25%, #ec4899 75%, #f472b6 100%)',
        }}
      />
    </div>
  )
}

export function LeagueLogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <div
      className={cn(
        'flex-shrink-0 rounded-xl',
        'bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600',
        'shadow-glow-purple',
        'flex items-center justify-center',
        'transition-all duration-300 ease-apple',
        'hover:shadow-glow-soft hover:scale-[1.02]',
        className
      )}
      style={{ width: size, height: size }}
    >
      <img
        src="/logo.png"
        alt="FTCL-2"
        className="w-full h-full object-contain p-1"
        style={{
          filter: 'brightness(0) invert(1) drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
        }}
      />
    </div>
  )
}