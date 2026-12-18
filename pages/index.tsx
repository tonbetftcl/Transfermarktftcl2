'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import ClubCard from '@/components/ClubCard'
import TransferFeed from '@/components/TransferFeed'
import { IconSearch, IconBot, IconUsers, IconFlame, IconArrowRight } from '@/components/Icons'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { LeagueLogoMark } from '@/components/LeagueLogo'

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

export default function Home() {
  const [clubs, setClubs] = useState<Club[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [topPlayers, setTopPlayers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/clubs').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/transfers').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/players?limit=6').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([clubsRes, transfersRes, playersRes]) => {
        if (cancelled) return
        setClubs(Array.isArray(clubsRes) ? clubsRes : [])
        setTransfers(Array.isArray(transfersRes) ? transfersRes : [])
        setTopPlayers(Array.isArray(playersRes) ? playersRes : [])
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative px-6 py-12 md:px-12 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <LeagueLogoMark size={56} className="animate-pulse-slow" />
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-purple-200 to-pink-400">
              FTCL-2 Transfermarkt
            </h1>
          </div>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-8 text-balance">
            Официальный трансферный портал Второй дивизона виртуальной футбольной лиги FTCL-2.
            Актуальные цены, бюджеты клубов, история трансферов и статистика игроков.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/clubs" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-xl font-semibold text-white transition-all duration-200 ease-apple shadow-glow-purple whileHover:scale-105 whileTap:scale-95">
              Все клубы
            </Link>
            <Link href="/transfers" className="px-8 py-3 border-2 border-purple-600 hover:bg-purple-600/10 hover:text-white rounded-xl font-semibold text-purple-400 transition-all duration-200 ease-apple whileHover:scale-105 whileTap:scale-95">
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
            label: 'Создатель',
            value: '@fanziks',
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
              <div className="text-2xl font-bold text-white tabular-nums">{stat.value}</div>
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
                  <span className="text-sm font-medium text-white">{t.player_name}</span>
                  <span className="text-[10px] text-gray-500">→</span>
                  <span className="text-sm font-semibold text-purple-400">{t.to_club}</span>
                  <span className="text-xs font-mono text-purple-500 tabular-nums">{Number(t.fee || 0).toLocaleString()}€</span>
                </div>
              ))}
              {!loading && transfers.length === 0 && (
                <div className="text-sm text-gray-500 px-2">Трансферов пока нет</div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clubs Grid */}
      <section className="px-6 py-12 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-1">Все клубы FTCL-2</h2>
              <p className="text-gray-500 text-sm">Нажмите на клуб, чтобы открыть карточку с составом и бюджетом</p>
            </div>
            <Link
              href="/clubs"
              className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
            >
              Все клубы <IconArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
            {!loading && clubs.length === 0 && (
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
            <LeagueLogoMark size={40} />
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
              <IconBot size={18} className="text-purple-400" />
              Канал лиги FTCL-2
            </a>
            <a
              href="https://t.me/ftcl2"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-600/30 bg-purple-900/20 text-purple-300 hover:text-white hover:border-purple-500 transition-all text-sm font-medium"
            >
              <IconUsers size={18} className="text-purple-400" />
              Сообщество
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-purple-900/20 text-center">
          <div className="flex flex-col items-center gap-3">
            <a href="https://t.me/fanziks" target="_blank" rel="noopener noreferrer" className="text-xs text-gray-600 hover:text-purple-400 transition-colors">
              создатель: @fanziks
            </a>
            <a href="/admin/login" className="text-[10px] text-gray-700 hover:text-gray-500 transition-colors">
              admin
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}