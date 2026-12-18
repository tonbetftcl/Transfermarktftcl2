'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { IconUsers, IconUser, IconEuroCircle, IconShieldAlert, IconClock, IconBot, IconArrowRight } from '@/components/Icons'
import { checkSession, removeToken } from '@/lib/auth'
import { motion } from 'framer-motion'
import { SnowfallToggleLabel } from '@/components/SnowfallToggle'

export default function AdminDashboard() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [stats, setStats] = useState({ clubs: 0, players: 0, transfers: 0, topPrice: 0 })

  useEffect(() => {
    let cancelled = false
    checkSession().then((ok) => {
      if (cancelled) return
      if (!ok) {
        router.replace('/admin/login')
        return
      }
      setReady(true)
      Promise.all([
        fetch('/api/clubs').then((r) => (r.ok ? r.json() : [])),
        fetch('/api/players').then((r) => (r.ok ? r.json() : [])),
        fetch('/api/transfers').then((r) => (r.ok ? r.json() : [])),
      ])
        .then(([clubs, players, transfers]) => {
          if (cancelled) return
          const list = Array.isArray(players) ? players : []
          setStats({
            clubs: Array.isArray(clubs) ? clubs.length : 0,
            players: list.length,
            transfers: Array.isArray(transfers) ? transfers.length : 0,
            topPrice: list.reduce((max: number, p: any) => Math.max(max, Number(p.price) || 0), 0),
          })
        })
        .catch(() => {})
    })
    return () => {
      cancelled = true
    }
  }, [router])

  function handleLogout() {
    removeToken()
    router.push('/admin/login')
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <p className="text-gray-500">Проверка доступа...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Панель администратора ТМ</h1>
              <p className="text-gray-500 text-sm">Управление клубами, игроками, ценами и трансферами FTCL-2</p>
            </div>
            <div className="flex items-center gap-3">
              <SnowfallToggleLabel />
              <span className="text-xs font-medium text-purple-400 bg-purple-900/20 px-3 py-1 rounded-full border border-purple-600/30">
                Админ ТМ
              </span>
              <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white transition-colors">
                Выйти
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-dark-800/50 border border-purple-900/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Клубы</p>
                  <p className="text-2xl font-bold text-white" id="stat-clubs">{stats.clubs}</p>
                </div>
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center text-purple-400">
                  <IconUsers size={20} />
                </div>
              </div>
            </div>
            <div className="bg-dark-800/50 border border-purple-900/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Игроки</p>
                  <p className="text-2xl font-bold text-white" id="stat-players">{stats.players}</p>
                </div>
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center text-purple-400">
                  <IconUser size={20} />
                </div>
              </div>
            </div>
            <div className="bg-dark-800/50 border border-purple-900/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Трансферы</p>
                  <p className="text-2xl font-bold text-white" id="stat-transfers">{stats.transfers}</p>
                </div>
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center text-purple-400">
                  <IconArrowRight size={20} />
                </div>
              </div>
            </div>
            <div className="bg-dark-800/50 border border-purple-900/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Топ цена</p>
                  <p className="text-2xl font-bold text-white">{stats.topPrice.toLocaleString('ru-RU')}€</p>
                </div>
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center text-purple-400">
                  <IconEuroCircle size={20} />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Link
              href="/admin/clubs"
              className="group flex items-center gap-4 px-6 py-5 rounded-2xl border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 hover:bg-purple-900/10 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <IconShieldAlert size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white mb-1">Клубы</h3>
                <p className="text-xs text-gray-500">Добавлять и редактировать клубы, бюджеты, логотипы</p>
              </div>
              <IconArrowRight size={16} className="text-purple-500 group-hover:translate-x-1 transition-transform ml-auto" />
            </Link>

            <Link
              href="/admin/players"
              className="group flex items-center gap-4 px-6 py-5 rounded-2xl border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 hover:bg-purple-900/10 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <IconUser size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white mb-1">Игроки</h3>
                <p className="text-xs text-gray-500">Добавлять игроков, позиции, цены, историю стоимости</p>
              </div>
              <IconArrowRight size={16} className="text-purple-500 group-hover:translate-x-1 transition-transform ml-auto" />
            </Link>

            <Link
              href="/admin/transfers"
              className="group flex items-center gap-4 px-6 py-5 rounded-2xl border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 hover:bg-purple-900/10 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <IconClock size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white mb-1">Трансферы и аренда</h3>
                <p className="text-xs text-gray-500">Оформлять переходы, аренды, свободных агентов</p>
              </div>
              <IconArrowRight size={16} className="text-purple-500 group-hover:translate-x-1 transition-transform ml-auto" />
            </Link>

            <Link
              href="/admin/ai"
              className="group flex items-center gap-4 px-6 py-5 rounded-2xl border border-purple-900/40 bg-dark-800/50 hover:border-purple-500/60 hover:bg-purple-900/10 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <IconBot size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white mb-1">ИИ-помощник</h3>
                <p className="text-xs text-gray-500">Автоматизация трансферов, проверка логотипов, правки по сайту</p>
              </div>
              <IconArrowRight size={16} className="text-purple-500 group-hover:translate-x-1 transition-transform ml-auto" />
            </Link>
          </div>

          {/* AI Info */}
          <div className="bg-dark-800/50 border border-purple-900/30 rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <IconBot size={20} className="text-purple-400" />
              О ИИ-помощнике
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              ИИ работает только в админ-панели и строго по теме сайта. Он не отвечает на вопросы о жизни,
              не пишет код, не делает несанкционированных правок. В начале каждого ответа стоит префикс:
            </p>
            <div className="bg-dark-900/50 border border-purple-900/50 rounded-lg p-3 font-mono text-xs text-purple-300">
              [by @fanziks]
            </div>
            <p className="mt-3 text-sm text-gray-400">
              Создан Загой (@fanziks). Модель: Gemini. Авторство защищено патентом.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
