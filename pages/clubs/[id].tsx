import { getSql } from '@/lib/db'
import Image from 'next/image'
import Link from 'next/link'
import { IconUser, IconShield, IconArrowRight, IconRotateCcw } from '@/components/Icons'
import { motion } from 'framer-motion'
import Navbar from '@/components/Navbar'

interface Club {
  id: string
  name: string
  logo?: string
  budget: number
  coach_name?: string
}

interface Player {
  id: string
  full_name: string
  position: string
  price: number
  club_id: string
  age?: number
}

export async function getServerSideProps({ params }: { params: { id: string } }) {
  try {
    const sql = getSql()
    const [clubRes, playersRes] = await Promise.all([
      sql`
        SELECT id, name, logo, budget::double precision AS budget, coach_name
        FROM clubs WHERE id = ${params.id}
      `,
      sql`
        SELECT id, full_name, position, price::double precision AS price, club_id, age
        FROM players WHERE club_id = ${params.id} ORDER BY price DESC
      `,
    ])
    const club = clubRes[0] || null
    if (!club) return { notFound: true }
    return { props: { club, players: playersRes || [] } }
  } catch {
    return { notFound: true }
  }
}

export default function ClubPage({ club, players }: { club: Club; players: Player[] }) {
  const squadValue = players.reduce((sum, p) => sum + (Number(p.price) || 0), 0)

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        {/* Club Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row gap-6 items-start md:items-center"
          >
            <div className="relative flex-shrink-0">
              {club.logo ? (
                <Image src={club.logo} alt={club.name} width={120} height={120} className="rounded-2xl shadow-glow-purple border-4 border-purple-900/50" />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-br from-purple-900 to-dark-800 rounded-2xl flex items-center justify-center shadow-glow-purple border-4 border-purple-900/50">
                  <span className="text-4xl font-bold text-white">{club.name.charAt(0)}</span>
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-white">{club.name}</h1>
                <span className="px-3 py-1 bg-purple-600/20 text-purple-400 text-xs font-bold rounded-full border border-purple-600/30">
                  FTCL-2 Дивизион 2
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Бюджет клуба</div>
                  <div className="text-2xl font-bold text-white">{Number(club.budget || 0).toLocaleString('ru-RU')}€</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Стоимость состава</div>
                  <div className="text-2xl font-bold text-purple-400">{squadValue.toLocaleString('ru-RU')}€</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Игроков в составе</div>
                  <div className="text-2xl font-bold text-white">{players.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-dark-800/50 border border-purple-900/30">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Главный тренер</div>
                  <div className="text-2xl font-bold text-white">{club.coach_name || '—'}</div>
                </div>
              </div>

              {club.coach_name && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-purple-900/20 border border-purple-700/30 mb-6">
                  <IconShield size={20} className="text-purple-500" />
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Главный тренер</div>
                    <div className="font-medium text-white">{club.coach_name}</div>
                  </div>
                  <span className="ml-auto text-[10px] text-gray-500">без трансферной цены</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Squad */}
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <IconUser size={20} className="text-purple-400" />
              Состав клуба
            </h2>
            <Link
              href="/admin/clubs"
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
            >
              Управление клубом <IconArrowRight size={16} />
            </Link>
          </div>

          {players.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.map((p) => (
                <motion.div
                  key={p.id}
                  whileHover={{ y: -4 }}
                  className="flex flex-col rounded-2xl overflow-hidden border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 transition-all duration-300"
                >
                  <div className="h-32 bg-dark-700/30 border-b border-purple-900/20 relative">
                    <div className="absolute top-2 left-2 bg-purple-900/80 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold text-purple-300 border border-purple-500/30">
                      {p.position}
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold text-white border border-purple-500/30">
                      {Number(p.price || 0).toLocaleString('ru-RU')}€
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors mb-1">{p.full_name}</h3>
                    <p className="text-xs text-gray-500 mb-3">{p.position}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-purple-500 font-bold text-lg">{Number(p.price || 0).toLocaleString('ru-RU')}€</span>
                      <Link
                        href={`/players/${p.id}`}
                        className="text-xs text-purple-400 hover:text-purple-300 underline underline-offset-2"
                      >
                        Карточка
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 mb-4">
                <IconRotateCcw size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Состав пуст</h3>
              <p className="text-gray-500 text-sm">В этом клубе пока нет игроков. Администратор ТМ может добавить их через админ-панель.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
