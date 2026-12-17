import { useState } from 'react'
import { getSql } from '@/lib/db'
import Navbar from '@/components/Navbar'
import { TransferFeed } from '@/components/TransferFeed'
import { IconArrowRight } from '@/components/Icons'
import { cn, formatDate } from '@/lib/utils'

interface Transfer {
  id: string
  player_name: string
  from_club: string
  to_club: string
  fee: number
  type: 'transfer' | 'loan' | 'free'
  seasons?: number
  date?: string
}

export async function getServerSideProps() {
  try {
    const sql = getSql()
    const rows = await sql`
      SELECT
        id, player_name, from_club, to_club,
        fee::double precision AS fee, type, seasons, date
      FROM transfers
      ORDER BY date DESC
    `
    const transfers = (rows || []).map((t: any) => ({
      ...t,
      date: t.date ? new Date(t.date).toISOString() : null,
    }))
    return { props: { transfers } }
  } catch {
    return { props: { transfers: [] } }
  }
}

const FILTERS: { key: 'all' | Transfer['type']; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'transfer', label: 'Трансферы' },
  { key: 'loan', label: 'Аренды' },
  { key: 'free', label: 'Свободные агенты' },
]

export default function TransfersPage({ transfers }: { transfers: Transfer[] }) {
  const [filter, setFilter] = useState<'all' | Transfer['type']>('all')
  const visible = filter === 'all' ? transfers : transfers.filter((t) => t.type === filter)

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Трансферы FTCL-2</h1>
              <p className="text-gray-500 text-sm">Все переходы, аренды и свободные агенты лиги</p>
            </div>
            <span className="text-xs text-purple-400 font-mono">Всего: {transfers.length}</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium border transition-all',
                  filter === f.key
                    ? 'bg-purple-600 text-white border-purple-500 shadow-glow-purple'
                    : 'bg-dark-800/50 text-gray-300 border-purple-900/40 hover:border-purple-500/60 hover:text-purple-300'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visible.length > 0 ? (
            <TransferFeed
              transfers={visible.map((t) => ({
                id: t.id,
                playerName: t.player_name,
                fromClub: t.from_club,
                toClub: t.to_club,
                fee: Number(t.fee || 0),
                type: t.type,
                seasons: t.seasons ?? undefined,
                date: formatDate(t.date),
              }))}
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-purple-900/40 bg-dark-800/50">
              <div className="w-16 h-16 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 mb-4">
                <IconArrowRight size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Трансферов пока нет</h3>
              <p className="text-gray-500 text-sm">Администратор ТМ может оформить переход через админ-панель.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
