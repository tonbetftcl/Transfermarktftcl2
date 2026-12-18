'use client'

import * as React from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'glass'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  isLoading?: boolean
  children: React.ReactNode
}

const variants = {
  primary: `
    bg-gradient-to-r from-purple-600 to-purple-700
    text-white
    shadow-glow-purple
    hover:from-purple-700 hover:to-purple-800
    hover:shadow-glow-soft
    active:from-purple-800 active:to-purple-900
    border-0
  `,
  secondary: `
    bg-purple-800/50
    text-white
    border border-purple-700/50
    hover:bg-purple-800
    hover:border-purple-600
    active:bg-purple-900
  `,
  outline: `
    bg-transparent
    text-purple-400
    border-2 border-purple-600
    hover:bg-purple-600/10
    hover:text-purple-300
    hover:border-purple-500
    active:bg-purple-600/20
  `,
  ghost: `
    bg-transparent
    text-purple-400
    hover:bg-purple-600/10
    hover:text-purple-300
    active:bg-purple-600/20
    border-0
  `,
  danger: `
    bg-gradient-to-r from-red-600 to-red-700
    text-white
    shadow-[0_0_20px_rgba(239,68,68,0.3)]
    hover:from-red-700 hover:to-red-800
    active:from-red-800 active:to-red-900
    border-0
  `,
  glass: `
    glass-dark
    text-white
    hover:bg-white/10
    hover:border-purple-600/50
    active:bg-white/5
    backdrop-blur-xl
  `,
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-base gap-2',
  lg: 'px-7 py-3.5 text-lg gap-2.5',
  icon: 'p-2.5',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading = false, disabled, children, ...props }, ref) => {
    const isDisabled = disabled || isLoading

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center rounded-2xl font-semibold',
          'transition-all duration-200 ease-apple',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-900',
          'aria-busy:opacity-70',
          variants[variant],
          sizes[size],
          className
        )}
        whileHover={{ scale: 1.02, y: -1 }}
        whileTap={{ scale: 0.98 }}
        aria-busy={isLoading}
        aria-disabled={isDisabled}
        {...props}
      >
        {isLoading && (
          <motion.svg
            className="h-4 w-4 animate-spin text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </motion.svg>
        )}
        {children}
      </motion.button>
    )
  }
)

Button.displayName = 'Button'