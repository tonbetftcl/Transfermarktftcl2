'use client'

import { useSnowfall } from './SnowfallProvider'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function SnowfallToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useSnowfall()

  return (
    <button
      onClick={toggle}
      className={cn(
        'relative inline-flex h-10 w-20 items-center rounded-full transition-all duration-300 ease-apple',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-900',
        enabled
          ? 'bg-gradient-to-r from-purple-600 to-pink-500 shadow-glow-purple'
          : 'bg-dark-700 border border-purple-900/50'
      )}
      aria-label={enabled ? 'Отключить снег' : 'Включить снег'}
      aria-pressed={enabled}
    >
      <motion.span
        animate={{ x: enabled ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="inline-block h-7 w-7 transform rounded-full bg-white shadow-lg
          flex items-center justify-center text-purple-600
          transition-colors duration-200"
      >
        {enabled ? '❄' : '☀'}
      </motion.span>
      <span className="absolute left-1/2 -translate-x-1/2 text-xs font-semibold text-white/80 pointer-events-none">
        {enabled ? 'ON' : 'OFF'}
      </span>
    </button>
  )
}

export function SnowfallToggleLabel() {
  const { enabled, toggle } = useSnowfall()

  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <SnowfallToggle />
      <span className="text-sm font-medium text-gray-300">
        Снег на сайте
      </span>
    </label>
  )
}