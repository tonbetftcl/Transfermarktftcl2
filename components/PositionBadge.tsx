'use client'

import { cn } from '@/lib/utils'

const positionCoords: Record<string, { x: number; y: number; label: string }> = {
  'GK': { x: 10, y: 50, label: 'ВР' },
  'RB': { x: 25, y: 20, label: 'ВП' },
  'CB': { x: 25, y: 50, label: 'ЦЗ' },
  'LB': { x: 25, y: 80, label: 'ЛЗ' },
  'RWB': { x: 15, y: 25, label: 'КВП' },
  'LWB': { x: 15, y: 75, label: 'КЛЗ' },
  'CDM': { x: 40, y: 50, label: 'ОП' },
  'CM': { x: 50, y: 50, label: 'ЦП' },
  'CAM': { x: 65, y: 50, label: 'АП' },
  'RM': { x: 75, y: 25, label: 'КП' },
  'LM': { x: 75, y: 75, label: 'ЛП' },
  'RW': { x: 85, y: 25, label: 'КН' },
  'LW': { x: 85, y: 75, label: 'ЛН' },
  'ST': { x: 90, y: 50, label: 'ЦН' },
  'CF': { x: 85, y: 50, label: 'ЦН' },
}

export default function PositionBadge({ position }: { position: string }) {
  const pos = positionCoords[position] || { x: 50, y: 50, label: position }

  return (
    <div className="relative w-full h-[200px] bg-gradient-to-b from-purple-900/30 to-dark-800/50 border border-purple-900/40 rounded-2xl overflow-hidden">
      {/* Field lines */}
      <div className="absolute inset-0 border border-purple-900/20" />
      <div className="absolute top-1/2 left-0 w-full border-t border-purple-900/20" />
      <div className="absolute top-1/2 left-1/2 w-[1px] h-full border-l border-purple-900/20" />

      {/* Position marker */}
      <div
        className="absolute"
        style={{
          left: `${pos.x}%`,
          top: `${pos.y}%`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-glow-purple border-2 border-white z-10">
          {pos.label}
        </div>
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-2 bg-purple-500" />
      </div>

      <div className="absolute bottom-2 left-0 w-full p-2 text-center">
        <span className="text-[10px] uppercase tracking-widest text-purple-400 font-bold bg-black/40 px-2 rounded">
          Позиция на поле
        </span>
      </div>
    </div>
  )
}
