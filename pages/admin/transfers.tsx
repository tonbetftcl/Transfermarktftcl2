'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { IconPlus, IconTrash2, IconSave, IconArrowRight, IconUser, IconClock, IconRotateCcw, IconEdit3, IconX } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { authHeaders, checkSession } from '@/lib/auth'
import { cn } from '@/lib/utils'

interface Transfer {
  id: string
  player_name: string
  from_club: string
  to_club: string
  fee: number
  type: string
  date: string
  seasons?: number
}

interface Player {
  id: string
  full_name: string
}

interface Club {
  id: string
  name: string
}

const EMPTY_FORM = {
  player_name: '',
  from_club: '',
  to_club: '',
  fee: '0',
  type: 'transfer' as 'transfer' | 'loan' | 'free',
  seasons: '1',
}

export default function AdminTransfers() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Transfer | null>(null)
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
      const [tRes, pRes, cRes] = await Promise.all([
        fetch('/api/transfers').then((r) => r.json()),
        fetch('/api/players?limit=100').then((r) => r.json()),
        fetch('/api/clubs').then((r) => r.json()),
      ])
      setTransfers(tRes || [])
      setPlayers(pRes || [])
      setClubs(cRes || [])
    } catch {
      setTransfers([])
      setPlayers([])
      setClubs([])
    } finally {
      setLoading(false)
    }
  }

  async function saveTransfer() {
    const body = {
      id: editing?.id,
      player_name: formData.player_name,
      from_club: formData.from_club,
      to_club: formData.to_club,
      fee: parseInt(formData.fee) || 0,
      type: formData.type,
      seasons: formData.type === 'loan' ? (parseInt(formData.seasons) || 1) : null,
    }
    const res = await fetch('/api/transfers', {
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
      alert(data.error || 'Не удалось сохранить трансфер')
    }
  }

  async function deleteTransfer(id: string) {
    if (!confirm('Удалить трансфер?')) return
    const res = await fetch(`/api/transfers?id=${id}`, { method: 'DELETE', headers: authHeaders() })
    if (!res.ok) alert('Не удалось удалить трансфер')
    loadData()
  }

  function selectTransfer(t: Transfer) {
    setEditing(t)
    setFormData({
      player_name: t.player_name,
      from_club: t.from_club,
      to_club: t.to_club,
      fee: String(t.fee ?? 0),
      type: t.type as any,
      seasons: String(t.seasons || 1),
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
              <h1 className="text-2xl font-bold text-white mb-1">Трансферы и аренда</h1>
              <p className="text-gray-500 text-sm">Оформление переходов, аренд и свободных агентов FTCL-2</p>
            </div>
            <Button onClick={() => { setEditing(null); setFormData(EMPTY_FORM); setOpen(true) }} variant="primary">
              <IconPlus size={20} /> Новый переход
            </Button>
          </div>

          <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-purple-900/30 bg-dark-900/50">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Игрок</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Из</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">В</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Сумма</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Тип</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/20">
                {transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-purple-900/10 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{t.player_name}</td>
                    <td className="px-6 py-4 text-gray-400">{t.from_club}</td>
                    <td className="px-6 py-4 text-gray-400">{t.to_club}</td>
                    <td className="px-6 py-4 font-mono text-gray-300">{Number(t.fee || 0).toLocaleString('ru-RU')}€</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        'px-2 py-1 text-xs font-bold rounded',
                        t.type === 'free' ? 'bg-green-900/20 text-green-400 border border-green-500/30' :
                        t.type === 'loan' ? 'bg-blue-900/20 text-blue-400 border border-blue-500/30' :
                        'bg-purple-900/20 text-purple-400 border border-purple-500/30'
                      )}>
                        {t.type === 'free' ? 'Свободный агент' : t.type === 'loan' ? `Аренда (${t.seasons} сезон.)` : 'Трансфер'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => selectTransfer(t)} className="mr-2">
                        <IconEdit3 size={16} /> Ред.
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => deleteTransfer(t.id)}>
                        <IconTrash2 size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
                {transfers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      Трансферов не найдено. Добавьте первый переход.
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
              <h3 className="font-bold text-white">{editing ? 'Редактировать трансфер' : 'Новый переход'}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><IconX size={24} /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); saveTransfer() }} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Имя игрока (полное ИФ)</label>
                <input
                  value={formData.player_name}
                  onChange={(e) => setFormData({ ...formData, player_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Иван Иванов"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Из клуба</label>
                  <input
                    value={formData.from_club}
                    onChange={(e) => setFormData({ ...formData, from_club: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Свободный агент или название клуба"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">В клуб</label>
                  <select
                    value={formData.to_club}
                    onChange={(e) => setFormData({ ...formData, to_club: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Выберите клуб</option>
                    {clubs.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Сумма (€)</label>
                  <input
                    value={formData.fee}
                    onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                    type="number"
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Тип</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="transfer">Трансфер</option>
                    <option value="loan">Аренда</option>
                    <option value="free">Свободный агент</option>
                  </select>
                </div>
              </div>
              {formData.type === 'loan' && (
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Сезонов аренды</label>
                  <input
                    value={formData.seasons}
                    onChange={(e) => setFormData({ ...formData, seasons: e.target.value })}
                    type="number"
                    className="w-full px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}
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
