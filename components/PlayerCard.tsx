'use client'

import Image from 'next/image'
import Link from 'next/link'
import { IconArrowRight } from '@/components/Icons'
import { motion } from 'framer-motion'

export interface PlayerCardProps {
  id: string
  fullName: string
  position: string
  clubName: string
  clubLogo?: string
  price: number
  age?: number
  className?: string
}

export function PlayerCard({
  id,
  fullName,
  position,
  clubName,
  clubLogo,
  price,
  className,
}: PlayerCardProps) {
  return (
    <Link
      href={`/players/${id}`}
      className={cn('group relative flex flex-col rounded-2xl overflow-hidden border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 transition-all duration-300 hover:shadow-glow hover:-translate-y-1', className)}
    >
      <div className="relative h-32 bg-dark-700/30 overflow-hidden">
        {clubLogo ? (
          <Image src={clubLogo} alt={clubName} fill className="object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-purple-900/50 to-dark-800 flex items-center justify-center">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-glow-purple">
              {clubName.charAt(0)}
            </div>
          </div>
        )}
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold text-purple-300 border border-purple-500/30">
          {position}
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors">{fullName}</h3>
          <span className="text-purple-500 font-bold text-lg">{price.toLocaleString()}€</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
          {age && <span>{age} лет</span>}
          <span className="w-1 h-1 bg-purple-500 rounded-full mx-1"></span>
          <span>{clubName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wider text-purple-400 font-bold">FTCL-2</span>
          <IconArrowRight size={14} className="text-purple-500 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  )
}

function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(' ')
}
