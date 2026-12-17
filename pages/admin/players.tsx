'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { IconPlus, IconTrash2, IconEdit3, IconSave, IconArrowRight, IconRotateCcw, IconX } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { authHeaders, checkSession } from '@/lib/auth'

interface Player {
  id: string
  full_name: string
  position: string
  price: number
  peak_price?: number
  club_id: string | null
  club_name?: string
  age?: number | null
}

interface Club {
  id: string
  name: string
}

const EMPTY_FORM = {
  full_name: '',
  position: '',
  price: '0',
  peak_price: '0',
  club_id: '',
  age: '',
}

export default function AdminPlayers() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [players, setPlayers] = useState<Player[]>([])
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Player | null>(null)
  const [formData, setFormData] = useState(EMPTY_FORM)

  useEffect(() => {
    let cancelled = false
    checkSession().then((ok) => {
      if (cancelled) return
      if (!ok) {
        router.replace('/admin/login')
        return
      }
      setReady(true)
      loadData()
    })
    return () => {
      cancelled = true
    }
  }, [router])

  async function loadData() {
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/players').then((r) => r.json()),
        fetch('/api/clubs').then((r) => r.json()),
      ])
      setPlayers(pRes || [])
      setClubs(cRes || [])
    } catch {
      setPlayers([])
      setClubs([])
    } finally {
      setLoading(false)
    }
  }

  async function savePlayer() {
    const body = {
      id: editing?.id,
      full_name: formData.full_name,
      position: formData.position,
      price: parseInt(formData.price) || 0,
      peak_price: parseInt(formData.peak_price) || 0,
      club_id: formData.club_id || null,
      age: formData.age ? parseInt(formData.age) : null,
    }
    const res = await fetch('/api/players', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body),
    })
    if (res.ok) {
      setOpen(false)
      setEditing(null)
      setFormData(EMPTY_FORM)
      loadData()
    } else {
      const data = await res.json().catch(() => ({}))
      alert(data.error || 'Не удалось сохранить игрока')
    }
  }

  async function deletePlayer(id: string) {
    if (!confirm('Удалить игрока?')) return
    const res = await fetch(`/api/players?id=${id}`, { method: 'DELETE', headers: authHeaders() })
    if (!res.ok) alert('Не удалось удалить игрока')
    loadData()
  }

  function selectPlayer(p: Player) {
    setEditing(p)
    setFormData({
      full_name: p.full_name,
      position: p.position,
      price: String(p.price ?? 0),
      peak_price: String(p.peak_price ?? p.price ?? 0),
      club_id: p.club_id || '',
      age: p.age ? String(p.age) : '',
    })
    setOpen(true)
  }

  if (!ready) {
    return <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4"><p className="text-gray-500">Проверка доступа...</p></div>
  }

  if (loading) return <div className="min-h-screen bg-dark-900 flex items-center justify-center text-gray-500">Загрузка...</div>

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Управление игроками</h1>
              <p className="text-gray-500 text-sm">Добавление и редактирование футболистов FTCL-2</p>
            </div>
            <Button onClick={() => { setEditing(null); setFormData(EMPTY_FORM); setOpen(true) }} variant="primary">
              <IconPlus size={20} /> Добавить игрока
            </Button>
          </div>

          <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-purple-900/30 bg-dark-900/50">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Игрок</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Позиция</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Цена</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Клуб</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/20">
                {players.map((p) => {
                  const club = clubs.find((c) => c.id === p.club_id)
                  return (
                    <tr key={p.id} className="hover:bg-purple-900/10 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">{p.full_name}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-purple-900/30 text-purple-400 text-xs font-bold rounded border border-purple-600/30">
                          {p.position}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 font-mono">{Number(p.price || 0).toLocaleString('ru-RU')}€</td>
                      <td className="px-6 py-4 text-gray-400">{club?.name || '—'}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => selectPlayer(p)} className="mr-2">
                          <IconEdit3 size={16} /> Ред.
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => deletePlayer(p.id)}>
                          <IconTrash2 size={16} />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
                {players.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      Игроки не найдены. Добавьте первого футболиста.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur z-50 flex items-center justify-center" onClick={() => setOpen(false)}>
          <div className="bg-dark-800 border border-purple-600/50 rounded-2xl p-6 w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white">{editing ? 'Редактировать игрока' : 'Новый игрок'}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><IconX size={24} /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); savePlayer() }} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Полное имя</label>
                <input
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Иван Иванов"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Позиция</label>
                  <input
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="ST, CM, GK и т.д."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Цена (€)</label>
                  <input
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    type="number"
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Пиковая цена (€)</label>
                  <input
                    value={formData.peak_price}
                    onChange={(e) => setFormData({ ...formData, peak_price: e.target.value })}
                    type="number"
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Клуб</label>
                  <select
                    value={formData.club_id}
                    onChange={(e) => setFormData({ ...formData, club_id: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Без клуба</option>
                    {clubs.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Возраст</label>
                <input
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  type="number"
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Необязательно"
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
