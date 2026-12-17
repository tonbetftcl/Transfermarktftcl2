'use client'

import { IconArrowRight, IconUser, IconClock } from '@/components/Icons'
import { cn } from '@/lib/utils'

export interface TransferItem {
  id: string
  playerName: string
  fromClub: string
  toClub: string
  fee: number
  type: 'transfer' | 'loan' | 'free'
  logoFrom?: string
  logoTo?: string
  date: string
  seasons?: number
}

export function TransferFeed({ transfers }: { transfers: TransferItem[] }) {
  return (
    <div className="space-y-2">
      {transfers.map((t) => (
        <div
          key={t.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl border border-purple-900/30 bg-dark-800/40 hover:bg-purple-900/20 transition-colors group'
          )}
        >
          <div className="w-10 h-10 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-400 border border-purple-600/30">
            {t.type === 'free' ? (
              <IconUser size={18} />
            ) : t.type === 'loan' ? (
              <IconClock size={18} />
            ) : (
              <IconArrowRight size={18} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{t.playerName}</p>
            <p className="text-[10px] text-gray-500 flex items-center gap-1">
              {t.type === 'loan' && `Аренда на ${t.seasons} сезон(ов) · `}
              {t.date}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400">{t.fromClub}</span>
            <span className="text-purple-500 font-bold">{t.fee.toLocaleString()}€</span>
            <span className="text-gray-400">{t.toClub}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TransferFeed
