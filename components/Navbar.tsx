'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { IconMenu, IconX, IconSearch, IconGlobe, IconShieldAlert, IconArrowRight, IconBot } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { getToken, removeToken } from '@/lib/auth'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { name: 'Главная', href: '/' },
  { name: 'Все клубы', href: '/clubs' },
  { name: 'Трансферы', href: '/transfers' },
  { name: 'Топ по цене', href: '/top-price' },
]

export default function Navbar() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [showResults, setShowResults] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 1) {
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
          const data = await res.json()
          setResults(data || [])
          setShowResults(true)
        } catch {
          setShowResults(false)
        }
      } else {
        setShowResults(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleLogin = () => {
    router.push('/admin/login')
  }

  const handleLogout = () => {
    removeToken()
    window.location.href = '/'
  }

  const token = getToken()
  const isAuth = mounted && !!token

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-80 transform transition-transform duration-300 ease-in-out',
          'bg-dark-900 border-r border-purple-900/50 shadow-2xl',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-6 border-b border-purple-900/30">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shadow-glow-purple">
              <IconGlobe size={24} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">FTCL-2</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-purple-400 hover:text-white transition-colors"
          >
            <IconX size={24} />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-purple-900/20 hover:text-purple-300 text-gray-300"
            >
              <IconGlobe size={20} className="text-purple-500" />
              {link.name}
            </Link>
          ))}

          <div className="border-t border-purple-900/30 mt-4 pt-4">
            <Link
              href="/search"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-purple-900/20 text-purple-400"
            >
              <IconSearch size={20} className="text-purple-400" />
              Поиск игроков и клубов
            </Link>
          </div>

          {isAuth ? (
            <>
              <Link
                href="/admin"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-purple-900/20 text-purple-400"
              >
                <IconShieldAlert size={20} className="text-purple-400" />
                Админ-панель ТМ
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-red-500/20 hover:text-red-400 text-gray-400"
              >
                <IconArrowRight size={20} className="text-red-500" />
                Выйти
              </button>
            </>
          ) : (
            <Button
              onClick={handleLogin}
              variant="primary"
              className="w-full px-4 py-3"
              size="sm"
            >
              Вход в админку
            </Button>
          )}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="px-4 py-3 bg-purple-900/20 rounded-xl border border-purple-700/30">
            <p className="text-xs text-purple-300 mb-1">Сообщество лиги</p>
            <div className="flex items-center gap-3">
              <Link
                href="https://t.me/ftcl2"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-purple-300 hover:text-purple-100 transition-colors"
              >
                <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                  <span className="text-[10px] font-bold">T</span>
                </div>
                Канал FTCL-2
              </Link>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Link
                href="https://t.me/lunarwex"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-purple-300 hover:text-purple-100 transition-colors"
              >
                <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                  <span className="text-[10px] font-bold">L</span>
                </div>
                Глава ТМ: @lunarwex
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-purple-900/30 bg-dark-900/80 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shadow-glow-purple">
              <IconGlobe size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">FTCL-2<span className="text-purple-500">TM</span></span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-300 hover:text-purple-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Поиск клуба или игрока..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 px-4 py-2.5 rounded-full bg-dark-800 border border-purple-900/50 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder-gray-500"
              />
              {showResults && results.length > 0 && (
                <div className="absolute z-50 mt-1 w-64 bg-dark-900 border border-purple-900/50 rounded-xl shadow-2xl overflow-hidden">
                  {results.slice(0, 6).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setSearchQuery('')
                        setShowResults(false)
                        router.push(r.type === 'club' ? `/clubs/${r.id}` : `/players/${r.id}`)
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-purple-900/30 border-b border-purple-900/20 last:border-0 text-sm text-gray-300 flex items-center gap-3"
                    >
                      {r.logo ? (
                        <img src={r.logo} alt={r.name} className="w-8 h-8 rounded object-cover border border-purple-700" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-purple-800 flex items-center justify-center text-purple-400 text-xs font-bold">
                          {r.name.charAt(0)}
                        </div>
                      )}
                      <span className="truncate">{r.name}</span>
                      <span className="ml-auto text-[10px] bg-purple-600/20 text-purple-300 px-1.5 py-0.5 rounded">
                        {r.type === 'club' ? 'Клуб' : 'Игрок'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg bg-dark-800 hover:bg-purple-900/30 text-purple-400 transition-colors md:hidden"
            >
              <IconMenu size={24} />
            </button>

            {isAuth ? (
              <Link
                href="/admin"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/10 border border-purple-500/30 text-purple-400 hover:bg-purple-600/20 hover:text-purple-300 transition-all text-sm font-medium"
              >
                <IconBot size={18} />
                Админ ТМ
              </Link>
            ) : (
              <Button
                onClick={handleLogin}
                variant="outline"
                size="sm"
                className="hidden md:block"
              >
                Вход
              </Button>
            )}
          </div>
        </div>
      </header>
    </>
  )
}
