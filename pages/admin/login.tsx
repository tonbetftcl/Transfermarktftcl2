'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { IconShieldAlert, IconArrowRight, IconMail, IconLock } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { checkSession, setToken } from '@/lib/auth'

export default function AdminLogin() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    checkSession().then((ok) => {
      if (!cancelled && ok) router.replace('/admin')
    })
    return () => {
      cancelled = true
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      })
      const data = await res.json()

      if (res.ok && data.token) {
        setToken(data.token)
        router.push('/admin')
      } else {
        setError(data.error || 'Неверный логин или пароль')
      }
    } catch {
      setError('Ошибка подключения к серверу')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="w-full max-w-md px-6">
        <div className="flex flex-col items-center justify-center text-center mb-8">
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center shadow-glow-purple mb-4">
            <IconShieldAlert size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">Админ-панель ТМ</h2>
          <p className="text-gray-500 text-sm mt-2">Вход для главы трансфермаркета FTCL-2</p>
        </div>

        <div className="bg-dark-800/50 border border-purple-900/30 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Логин</label>
              <div className="relative">
                <IconMail size={18} className="absolute left-3 top-3 text-purple-600" />
                <input
                  type="text"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder-gray-600"
                  placeholder="Введите логин"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Пароль</label>
              <div className="relative">
                <IconLock size={18} className="absolute left-3 top-3 text-purple-600" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder-gray-600"
                  placeholder="Введите пароль"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full py-3"
              size="lg"
            >
              Войти в панель
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-purple-900/30 text-center">
            <p className="text-xs text-gray-500 mb-3">Возврат на сайт</p>
            <Link href="/" className="text-sm text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2 inline-flex">
              <IconArrowRight size={16} /> На главную FTCL-2 TM
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
