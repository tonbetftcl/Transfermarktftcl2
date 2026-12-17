'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { IconPlus, IconTrash2, IconEdit3, IconSave, IconSearch, IconX } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { authHeaders, checkSession } from '@/lib/auth'

interface Club {
  id: string
  name: string
  logo?: string
  budget: number
  coach_name?: string
}

export default function AdminClubs() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Club | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{
    name: string
    logo: string
    budget: string
    coach_name: string
  }>({
    defaultValues: { name: '', logo: '', budget: '0', coach_name: '' },
  })

  useEffect(() => {
    let cancelled = false
    checkSession().then((ok) => {
      if (cancelled) return
      if (!ok) {
        router.replace('/admin/login')
        return
      }
      setReady(true)
      loadClubs()
    })
    return () => {
      cancelled = true
    }
  }, [router])

  async function loadClubs() {
    try {
      const res = await fetch('/api/clubs')
      const data = await res.json()
      setClubs(data || [])
    } catch {
      setClubs([])
    } finally {
      setLoading(false)
    }
  }

  async function saveClub(data: any) {
    const body = {
      id: editing?.id,
      name: data.name,
      logo: data.logo || undefined,
      budget: parseInt(data.budget) || 0,
      coach_name: data.coach_name || undefined,
    }
    const res = await fetch('/api/clubs', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body),
    })
    if (res.ok) {
      setOpen(false)
      setEditing(null)
      reset({ name: '', logo: '', budget: '0', coach_name: '' })
      loadClubs()
    } else {
      const data = await res.json().catch(() => ({}))
      alert(data.error || 'Не удалось сохранить клуб')
    }
  }

  function selectClub(club: Club) {
    setEditing(club)
    reset({
      name: club.name,
      logo: club.logo || '',
      budget: String(club.budget ?? 0),
      coach_name: club.coach_name || '',
    })
    setOpen(true)
  }

  async function deleteClub(id: string) {
    if (!confirm('Удалить клуб?')) return
    const res = await fetch(`/api/clubs?id=${id}`, { method: 'DELETE', headers: authHeaders() })
    if (!res.ok) alert('Не удалось удалить клуб')
    loadClubs()
  }

  if (!ready) {
    return <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4"><p className="text-gray-500">Проверка доступа...</p></div>
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Управление клубами</h1>
              <p className="text-gray-500 text-sm">Добавление, редактирование и удаление клубов FTCL-2</p>
            </div>
            <Button onClick={() => { setEditing(null); reset({ name: '', logo: '', budget: '0', coach_name: '' }); setOpen(true) }} variant="primary">
              <IconPlus size={20} /> Добавить клуб
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 text-gray-500">Загрузка...</div>
          ) : (
            <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-purple-900/30 bg-dark-900/50">
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Логотип</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Название</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Бюджет</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Тренер</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/20">
                  {clubs.map((club) => (
                    <tr key={club.id} className="hover:bg-purple-900/10 transition-colors">
                      <td className="px-6 py-4">
                        {club.logo ? (
                          <img src={club.logo} alt={club.name} className="w-10 h-10 rounded-lg object-cover border border-purple-700" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-500 font-bold text-xs">
                            {club.name.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-white">{club.name}</td>
                      <td className="px-6 py-4 text-gray-400">{club.budget?.toLocaleString() || '0'}€</td>
                      <td className="px-6 py-4 text-gray-400">{club.coach_name || '—'}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => selectClub(club)} className="mr-2">
                          <IconEdit3 size={16} /> Ред.
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => deleteClub(club.id)}>
                          <IconTrash2 size={16} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {clubs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        Клубы не найдены. Добавьте первый клуб.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur z-50 flex items-center justify-center" onClick={() => setOpen(false)}>
          <div
            className="bg-dark-800 border border-purple-600/50 rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white">{editing ? 'Редактировать клуб' : 'Новый клуб'}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white">
                <IconX size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit(saveClub)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Название клуба</label>
                <input
                  {...register('name')}
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Название клуба"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Ссылка на логотип</label>
                <input
                  {...register('logo')}
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Бюджет (€)</label>
                <input
                  {...register('budget')}
                  type="number"
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Главный тренер</label>
                <input
                  {...register('coach_name')}
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Имя тренера"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" className="flex-1">
                  <IconSave size={20} /> Сохранить
                </Button>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Отмена
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
