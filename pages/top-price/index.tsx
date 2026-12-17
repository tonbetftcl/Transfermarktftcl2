import { getSql } from '@/lib/db'
import Navbar from '@/components/Navbar'
import { PlayerCard } from '@/components/PlayerCard'
import { IconFlame } from '@/components/Icons'

interface TopPlayer {
  id: string
  full_name: string
  position: string
  price: number
  age?: number
  club_name?: string
  club_logo?: string
}

export async function getServerSideProps() {
  try {
    const sql = getSql()
    const rows = await sql`
      SELECT
        p.id, p.full_name, p.position,
        p.price::double precision AS price,
        p.age,
        c.name AS club_name,
        c.logo AS club_logo
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      ORDER BY p.price DESC
      LIMIT 50
    `
    return { props: { players: rows || [] } }
  } catch {
    return { props: { players: [] } }
  }
}

export default function TopPricePage({ players }: { players: TopPlayer[] }) {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
              <IconFlame size={24} className="text-red-500" />
              Топ игроков по цене
            </h1>
            <p className="text-gray-500 text-sm">Самые дорогие футболисты FTCL-2</p>
          </div>

          {players.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.map((p, i) => (
                <PlayerCard
                  key={p.id}
                  id={p.id}
                  fullName={p.full_name}
                  position={p.position}
                  clubName={p.club_name || 'Свободный агент'}
                  clubLogo={p.club_logo || undefined}
                  price={Number(p.price || 0)}
                  age={p.age}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-purple-900/40 bg-dark-800/50">
              <div className="w-16 h-16 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 mb-4">
                <IconFlame size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Игроков пока нет</h3>
              <p className="text-gray-500 text-sm">Администратор ТМ ещё не добавил игроков.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
