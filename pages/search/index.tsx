import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { getSql } from '@/lib/db'
import Navbar from '@/components/Navbar'
import { IconSearch, IconArrowRight } from '@/components/Icons'

interface SearchResult {
  id: string
  name: string
  type: 'club' | 'player'
  logo?: string
  club_name?: string
  position?: string
  price?: number
}

export async function getServerSideProps({ query }: { query: { q?: string } }) {
  const q = typeof query.q === 'string' ? query.q.trim() : ''
  if (!q) return { props: { results: [], q: '' } }
  try {
    const sql = getSql()
    const term = `%${q}%`
    const clubsRes = await sql`
      SELECT id, name, logo, 'club' AS type
      FROM clubs WHERE name ILIKE ${term}
      ORDER BY name ASC LIMIT 20
    `
    const playersRes = await sql`
      SELECT
        p.id, p.full_name AS name, 'player' AS type,
        p.position, p.price::double precision AS price,
        c.name AS club_name
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      WHERE p.full_name ILIKE ${term}
      ORDER BY p.price DESC LIMIT 20
    `
    return { props: { results: [...clubsRes, ...playersRes], q } }
  } catch {
    return { props: { results: [], q } }
  }
}

export default function SearchPage({ results, q }: { results: SearchResult[]; q: string }) {
  const router = useRouter()
  const [query, setQuery] = useState(q)

  useEffect(() => {
    setQuery(q)
  }, [q])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    router.push(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search')
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <section className="px-6 py-8 md:px-12">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
              <IconSearch size={24} className="text-purple-400" />
              Поиск
            </h1>
            <p className="text-gray-500 text-sm">Найдите клуб или игрока FTCL-2</p>
          </div>

          <form onSubmit={onSubmit} className="mb-8">
            <div className="relative">
              <IconSearch size={18} className="absolute left-4 top-3.5 text-purple-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Введите название клуба или имя игрока..."
                className="w-full pl-12 pr-28 py-3 rounded-full bg-dark-800 border border-purple-900/50 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder-gray-500"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 px-5 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-sm font-semibold text-white transition-colors"
              >
                Найти
              </button>
            </div>
          </form>

          {q && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-purple-900/40 bg-dark-800/50">
              <div className="w-16 h-16 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 mb-4">
                <IconSearch size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Ничего не найдено</h3>
              <p className="text-gray-500 text-sm">Попробуйте изменить запрос.</p>
            </div>
          )}

          {!q && (
            <p className="text-sm text-gray-500 text-center">Введите запрос, чтобы начать поиск.</p>
          )}

          {results.length > 0 && (
            <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 overflow-hidden divide-y divide-purple-900/20">
              {results.map((r) => (
                <Link
                  key={`${r.type}-${r.id}`}
                  href={r.type === 'club' ? `/clubs/${r.id}` : `/players/${r.id}`}
                  className="flex items-center gap-3 px-5 py-4 hover:bg-purple-900/20 transition-colors"
                >
                  {r.logo ? (
                    <img src={r.logo} alt={r.name} className="w-10 h-10 rounded-lg object-cover border border-purple-700" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-purple-800 flex items-center justify-center text-purple-300 text-sm font-bold">
                      {r.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{r.name}</div>
                    {r.type === 'player' && (
                      <div className="text-[11px] text-gray-500">
                        {r.position} · {r.club_name || 'Свободный агент'}
                      </div>
                    )}
                  </div>
                  {r.type === 'player' && r.price !== undefined && (
                    <span className="text-xs font-mono text-purple-400">{Number(r.price).toLocaleString('ru-RU')}€</span>
                  )}
                  <span className="text-[10px] bg-purple-600/20 text-purple-300 px-1.5 py-0.5 rounded">
                    {r.type === 'club' ? 'Клуб' : 'Игрок'}
                  </span>
                  <IconArrowRight size={14} className="text-purple-500" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
