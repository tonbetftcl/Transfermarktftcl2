'use client'

import Image from 'next/image'
import Link from 'next/link'
import { IconArrowRight } from '@/components/Icons'
import { cn } from '@/lib/utils'

export interface ClubCardProps {
  id: string
  name: string
  logo?: string
  budget?: number
  squadValue?: number
  playersCount?: number
  className?: string
}

export default function ClubCard({
  id,
  name,
  logo,
  budget,
  squadValue,
  playersCount,
  className,
}: ClubCardProps) {
  return (
    <Link
      href={`/clubs/${id}`}
      className={cn('group flex flex-col rounded-2xl overflow-hidden border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 transition-all duration-300 hover:shadow-glow hover:-translate-y-1 cursor-pointer', className)}
    >
      <div className="relative h-48 bg-dark-700/30 overflow-hidden">
        {logo ? (
          <Image src={logo} alt={name} fill className="object-cover opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-purple-900/60 to-dark-800 flex items-center justify-center">
            <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-glow-purple">
              {name.charAt(0)}
            </div>
          </div>
        )}
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold text-purple-300 border border-purple-500/30">
          FTCL-2
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors text-lg">{name}</h3>
          <IconArrowRight size={16} className="text-purple-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs text-gray-400 mb-4">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
            Бюджет: {budget ? budget.toLocaleString() : '—'}€
          </div>
          <div className="flex items-center gap-1 text-right">
            <span className="w-3 h-3 bg-purple-400 rounded-full"></span>
            Состав: {squadValue ? squadValue.toLocaleString() : '—'}€
          </div>
        </div>

        {playersCount !== undefined && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-1 h-1 bg-purple-600 rounded-full"></span>
            {playersCount} игроков в составе
          </div>
        )}
      </div>
    </Link>
  )
}
