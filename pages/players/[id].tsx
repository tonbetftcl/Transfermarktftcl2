import { getSql } from '@/lib/db'
import Image from 'next/image'
import Link from 'next/link'
import { IconEuroCircle, IconRotateCcw, IconArrowRight, IconShieldAlert } from '@/components/Icons'
import { motion } from 'framer-motion'
import PositionBadge from '@/components/PositionBadge'
import Navbar from '@/components/Navbar'

interface Player {
  id: string
  full_name: string
  position: string
  price: number
  peak_price?: number
  club_id: string
  age?: number
  price_history?: any
  club_history?: any
}

interface Club {
  id: string
  name: string
  logo?: string
}

function parseArray(value: any): any[] {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

export async function getServerSideProps({ params }: { params: { id: string } }) {
  try {
    const sql = getSql()
    const playerRes = await sql`
      SELECT
        id, full_name, position,
        price::double precision AS price,
        peak_price::double precision AS peak_price,
        club_id, age, price_history, club_history
      FROM players WHERE id = ${params.id}
    `
    const player = playerRes[0] || null
    if (!player) return { notFound: true }

    let club: Club | null = null
    if (player.club_id) {
      const clubRes = await sql`SELECT id, name, logo FROM clubs WHERE id = ${player.club_id} LIMIT 1`
      club = clubRes[0] || null
    }

    return {
      props: {
        player: { ...player, price_history: parseArray(player.price_history), club_history: parseArray(player.club_history) },
        club,
      },
    }
  } catch {
    return { notFound: true }
  }
}

export default function PlayerPage({ player, club }: { player: Player; club: Club | null }) {
  const priceHistory = parseArray(player.price_history)
  const clubHistory = parseArray(player.club_history)

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        {/* Player Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row gap-8 items-start md:items-center"
          >
            <div className="relative flex-shrink-0 w-40 h-40">
              <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-dark-800 rounded-full flex items-center justify-center border-4 border-purple-900/50 shadow-glow-purple relative overflow-hidden">
                <span className="text-6xl font-bold text-white/10 select-none absolute">
                  {player.full_name.charAt(0)}
                </span>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-3xl font-bold text-white">{player.full_name}</h1>
                {player.age && (
                  <span className="px-3 py-1 bg-purple-900/30 text-purple-400 text-xs font-bold rounded-full border border-purple-600/30">
                    {player.age} лет
                  </span>
                )}
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-xs uppercase tracking-wider text-gray-500">Позиция</span>
                </div>
                <PositionBadge position={player.position} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Текущая цена</div>
                  <div className="text-3xl font-bold text-purple-400">{Number(player.price || 0).toLocaleString('ru-RU')}€</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Пиковая стоимость</div>
                  <div className="text-2xl font-bold text-white">{Number(player.peak_price || player.price || 0).toLocaleString('ru-RU')}€</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Текущий клуб</div>
                  <div className="text-white font-bold truncate">{club?.name || '—'}</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Статус</div>
                  <div className="text-white font-bold">{club ? 'Под контрактом' : 'Свободный агент'}</div>
                </div>
              </div>

              {club && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-purple-900/20 border border-purple-700/30">
                  {club.logo ? (
                    <Image src={club.logo} alt={club.name} width={32} height={32} className="rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-purple-800 flex items-center justify-center text-purple-300 text-xs font-bold">
                      {club.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Клуб</div>
                    <div className="font-medium text-white">{club.name}</div>
                  </div>
                  <Link href={`/clubs/${club.id}`} className="ml-auto text-xs text-purple-400 hover:text-purple-300 underline underline-offset-2 flex items-center gap-1">
                    Открыть клуб <IconArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Price History */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <IconEuroCircle size={20} className="text-purple-400" />
                  История стоимости
                </h3>
                <span className="text-xs text-purple-400 font-mono">FTCL-2</span>
              </div>

              <div className="space-y-3">
                {priceHistory.length > 0 ? (
                  priceHistory.map((h: any, i: number) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-purple-900/20 last:border-0">
                      <div className="flex-1">
                        <span className="text-sm text-white">{h.date || 'Неизвестно'}</span>
                        <br />
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider">{h.club || '—'}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-purple-400">{Number(h.price || 0).toLocaleString('ru-RU')}€</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <IconRotateCcw size={32} className="mx-auto mb-3 opacity-50" />
                    <p>История изменений цены пока недоступна</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Club History */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 p-6 sticky top-24">
              <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                <IconShieldAlert size={20} className="text-purple-400" />
                История клубов
              </h3>

              <div className="space-y-4">
                {clubHistory.length > 0 ? (
                  clubHistory.map((h: any, i: number) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-400 border border-purple-700/30 shrink-0">
                        {h.name ? h.name.charAt(0) : '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{h.name || 'Неизвестный клуб'}</div>
                        <div className="text-[10px] text-gray-500">{h.years || ''}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>История переходов пока недоступна</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
