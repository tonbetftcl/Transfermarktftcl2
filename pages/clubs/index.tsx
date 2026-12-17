import { getSql } from '@/lib/db'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import ClubCard from '@/components/ClubCard'
import { IconUsers, IconArrowRight } from '@/components/Icons'

interface Club {
  id: string
  name: string
  logo?: string
  budget?: number
  squad_value?: number
  players_count?: number
}

export async function getServerSideProps() {
  try {
    const sql = getSql()
    const clubs = await sql`
      SELECT
        c.id, c.name, c.logo,
        c.budget::double precision AS budget,
        COALESCE(SUM(p.price), 0)::double precision AS squad_value,
        COUNT(p.id)::int AS players_count
      FROM clubs c
      LEFT JOIN players p ON p.club_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `
    return { props: { clubs: clubs || [] } }
  } catch {
    return { props: { clubs: [] } }
  }
}

export default function ClubsPage({ clubs }: { clubs: Club[] }) {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Все клубы FTCL-2</h1>
              <p className="text-gray-500 text-sm">Нажмите на клуб, чтобы открыть карточку с составом и бюджетом</p>
            </div>
            <Link href="/top-price" className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1">
              Топ по цене <IconArrowRight size={16} />
            </Link>
          </div>

          {clubs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {clubs.map((club) => (
                <ClubCard
                  key={club.id}
                  id={club.id}
                  name={club.name}
                  logo={club.logo || undefined}
                  budget={club.budget}
                  squadValue={club.squad_value}
                  playersCount={club.players_count}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-purple-900/40 bg-dark-800/50">
              <div className="w-16 h-16 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 mb-4">
                <IconUsers size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Клубы пока не добавлены</h3>
              <p className="text-gray-500 text-sm max-w-sm">
                Администратор ТМ ещё не добавил клубы. Зайдите в админ-панель, чтобы создать их.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
