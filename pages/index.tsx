import { getSql } from '@/lib/db'
import { getToken } from '@/lib/auth'
import Navbar from '@/components/Navbar'
import ClubCard from '@/components/ClubCard'
import TransferFeed from '@/components/TransferFeed'
import { IconSearch, IconBot, IconUsers, IconFlame, IconArrowRight } from '@/components/Icons'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface Club {
  id: string
  name: string
  logo?: string
  budget?: number
  squad_value?: number
  players_count?: number
}

interface Transfer {
  id: string
  player_name: string
  from_club: string
  to_club: string
  fee: number
  type: string
  logo_from?: string
  logo_to?: string
  date: string
  seasons?: number
}

export default async function Home() {
  let clubs: Club[] = []
  let transfers: Transfer[] = []
  let topPlayers: any[] = []

  try {
    const [clubsRes, transfersRes, playersRes] = await Promise.all([
      fetch('/api/clubs').then((r) => r.json()),
      fetch('/api/transfers').then((r) => r.json()),
      fetch('/api/players?limit=6').then((r) => r.json()),
    ])
    clubs = clubsRes || []
    transfers = transfersRes || []
    topPlayers = playersRes || []
  } catch {
    // fallback mock data if API not available
    clubs = [
      { id: '1', name: 'Фаворит FC', logo: '', budget: 50000000, squad_value: 42000000, players_count: 18 },
      { id: '2', name: 'Спартак-2', logo: '', budget: 35000000, squad_value: 28000000, players_count: 16 },
      { id: '3', name: 'Динамо-М', logo: '', budget: 28000000, squad_value: 22000000, players_count: 15 },
    ]
    transfers = [
      { id: '1', player_name: 'Иван Петров', from_club: 'Свободный агент', to_club: 'Фаворит FC', fee: 0, type: 'free', date: '2 ч. назад' },
      { id: '2', player_name: 'Алексей Смирнов', from_club: 'Динамо-М', to_club: 'Спартак-2', fee: 4500000, type: 'transfer', date: '5 ч. назад' },
    ]
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative px-6 py-12 md:px-12 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent -z-10" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shadow-glow-purple animate-pulse-slow">
              <IconSearch size={24} className="text-white" />
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-purple-200 to-pink-400">
              FTCL-2 Transfermarkt
            </h1>
          </div>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-8">
            Официальный трансферный портал Второй дивизона виртуальной футбольной лиги FTCL-2. 
            Актуальные цены, бюджеты клубов, история трансферов и статистика игроков.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/clubs" className="px-8 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold text-white transition-all shadow-glow-purple">
              Все клубы
            </Link>
            <Link href="/transfers" className="px-8 py-3 border border-purple-600 hover:bg-purple-600 hover:text-white rounded-xl font-semibold text-purple-400 transition-all">
              Трансферы
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-purple-900/30 bg-dark-800/30 px-6 py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[{
            label: 'Клубы',
            value: clubs.length,
            icon: <IconUsers size={20} className="text-purple-400" />,
          }, {
            label: 'Трансферы',
            value: transfers.length,
            icon: <IconArrowRight size={20} className="text-purple-400" />,
          }, {
            label: 'Топ цена',
            value: topPlayers.reduce((max, p) => Math.max(max, p.price || 0), 0).toLocaleString(),
            icon: <IconFlame size={20} className="text-purple-400" />,
          }, {
            label: 'Глава ТМ',
            value: '@lunarwex',
            icon: <IconBot size={20} className="text-purple-400" />,
          }].map((stat, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="p-4 rounded-xl border border-purple-900/40 bg-dark-900/50"
            >
              <div className="flex items-center gap-3 mb-2">
                {stat.icon}
                <span className="text-[10px] uppercase tracking-widest text-purple-400 font-bold">{stat.label}</span>
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Transfers Ticker */}
      <section className="px-6 py-6 border-b border-purple-900/30 bg-dark-900/40">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <IconFlame size={18} className="text-red-500" />
              Свежие трансферы
            </h3>
            <span className="text-xs text-purple-400 font-mono">online · обновляется в реальном времени</span>
          </div>

          <div className="relative overflow-hidden h-48">
            <div className="flex animate-[marquee_20s_linear_infinite] gap-8 px-2">
              {transfers.map((t) => (
                <div key={t.id} className="flex items-center gap-3 px-4 py-2 bg-dark-800/50 rounded-lg border border-purple-900/30 whitespace-nowrap shrink-0">
                  <span className="text-[10px] bg-purple-600/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-600/30">
                    {t.type === 'free' ? 'Свободный агент' : t.type === 'loan' ? 'Аренда' : 'Трансфер'}
                  </span>
                  <span className="text-sm font-medium text-white">{t.playerName}</span>
                  <span className="text-[10px] text-gray-500">→</span>
                  <span className="text-sm font-semibold text-purple-400">{t.toClub}</span>
                  <span className="text-xs font-mono text-purple-500">{t.fee.toLocaleString()}€</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clubs Grid */}
      <section className="px-6 py-12 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Все клубы FTCL-2</h2>
              <p className="text-gray-500 text-sm">Нажмите на клуб, чтобы открыть карточку с составом и бюджетом</p>
            </div>
            <Link
              href="/clubs"
              className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
            >
              Все клубы <IconArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {clubs.map((club) => (
              <ClubCard
                key={club.id}
                id={club.id}
                name={club.name}
                logo={club.logo}
                budget={club.budget}
                squadValue={club.squad_value}
                playersCount={club.players_count}
              />
            ))}
            {clubs.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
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
        </div>
      </section>

      {/* Telegram footer links */}
      <footer className="border-t border-purple-900/30 bg-dark-800/40 px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shadow-glow-purple">
              <GlobeIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">FTCL-2 Transfermarkt</h3>
              <p className="text-xs text-gray-500">Виртуальная футбольная лига — Второй дивизион</p>
            </div>
          </div>

          <div className="flex gap-6">
            <a
              href="https://t.me/ftcl2"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-600/30 bg-purple-900/20 text-purple-300 hover:text-white hover:border-purple-500 transition-all text-sm font-medium"
            >
              <TelegramIcon className="w-5 h-5" />
              Канал лиги FTCL-2
            </a>
            <a
              href="https://t.me/lunarwex"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-600/30 bg-purple-900/20 text-purple-300 hover:text-white hover:border-purple-500 transition-all text-sm font-medium"
            >
              <UserIcon className="w-5 h-5" />
              Глава ТМ: @lunarwex
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-purple-900/20 text-center text-xs text-gray-600">
          Сделано для FTCL-2 &bull; Разработано с патентом автора Загая (@fanziks)
        </div>
      </footer>
    </div>
  )
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 019-9" />
    </svg>
  )
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className={className}>
      <path d="M8.02 21.88c.26-.65.6-1.2.82-1.61.32-.6.55-1.33.68-1.76l.26-.8c.15-.39.26-.91.26-1.58 0-1.13-.2-2.19-.5-3.07-.1-.31-.17-.65-.17-1.01 0-.24.03-.56.08-.93l-.01-.07c.02-.42.11-.85.22-1.31l.1-.42c.11-.47.16-1.05.16-1.69 0-.76-.07-1.54-.14-2.32-.04-.47-.06-1.04-.06-1.65 0-.39 0-.75.01-1.08l.02-.57c.01-.4.03-1.18-.23-1.73-.25-.54-.7-.9-1.22-1.07-.38-.12-.79-.12-1.15 0-.6.2-.97.69-1.22 1.23l-.34.7c-.26.52-.43 1.19-.43 1.94 0 .57.12 1.06.25 1.48l.2.65c.17.54.26 1.16.26 1.82 0 .49-.04.92-.09 1.29l-.01.06c-.02.37-.05.82-.14 1.35l-.08.47c-.1.57-.16 1.26-.16 1.99 0 .74.07 1.53.15 2.34.05.5.08 1.12.08 1.67 0 .36 0 .69-.01.98l-.02.58c-.01.36-.03 1.06.22 1.58.25.51.71.88 1.24 1.05.38.12.79.12 1.15 0 .6-.2.97-.69 1.22-1.23l.34-.7c.26-.52.43-1.19.43-1.94 0-.57-.12-1.06-.25-1.48l-.2-.65c-.17-.54-.26-1.16-.26-1.82 0-.49.04-.92.09-1.29l.01-.06c.02-.37.05-.82.14-1.35l.08-.47c.1-.57.16-1.26.16-1.99 0-.74-.07-1.53-.15-2.34-.05-.5-.08-1.12-.08-1.67 0-.36 0-.69.01-.98l.02-.58c.01-.36.03-1.06-.22-1.58-.25-.51-.71-.88-1.24-1.05-.38-.12-.79-.12-1.15 0-.6.2-.97.69-1.22 1.23l-.34.7c-.26.52-.43 1.19-.43 1.94 0 .57.12 1.06.25 1.48l.2.65c.17.54.26 1.16.26 1.82 0 .49-.04.92-.09 1.29l-.01.06c-.02.37-.05.82-.14 1.35l-.08.47c-.1.57-.16 1.26-.16 1.99 0 .74.07 1.53.15 2.34.05.5.08 1.12.08 1.67 0 .36 0 .69-.01.98l-.02.58c-.01.36-.03 1.06.22 1.58.25.51.71.88 1.24 1.05.38.12.79.12 1.15 0 .6-.2.97-.69 1.22-1.23l.34-.7c.26-.52.43-1.19.43-1.94 0-.57-.12-1.06-.25-1.48l-.2-.65c-.17-.54-.26-1.16-.26-1.82 0-.49.04-.92.09-1.29l.01-.06c.02-.37.05-.82.14-1.35l.08-.47c.1-.57.16-1.26.16-1.99 0-.74-.07-1.53-.15-2.34-.05-.5-.08-1.12-.08-1.67 0-.36 0-.69.01-.98l.02-.58c.01-.36.03-1.06-.22-1.58-.25-.51-.71-.88-1.24-1.05-.38-.12-.79-.12-1.15 0-.6.2-.97.69-1.22 1.23l-.34.7c-.26.52-.43 1.19-.43 1.94 0 .57.12 1.06.25 1.48l.2.65c.17.54.26 1.16.26 1.82 0 .49-.04.92-.09 1.29l-.01.06c-.02.37-.05.82-.14 1.35l-.08.47c-.1.57-.16 1.26-.16 1.99 0 .74.07 1.53.15 2.34.05.5.08 1.12.08 1.67 0 .36 0 .69-.01.98l-.02.58c-.01.36-.03 1.06.22 1.58.25.51.71.88 1.24 1.05.38.12.79.12 1.15 0 .6-.2-.25-.25-.25-.25" />
    </svg>
  )
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}
