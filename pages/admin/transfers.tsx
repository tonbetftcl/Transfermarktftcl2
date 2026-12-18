'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { IconPlus, IconTrash2, IconSave, IconArrowRight, IconUser, IconClock, IconRotateCcw, IconEdit3, IconX, IconShieldAlert } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { authHeaders, checkSession } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { ErrorBoundary } from '@/components/ErrorBoundary'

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
  return (
    <ErrorBoundary>
      <AdminTransfersContent />
    </ErrorBoundary>
  )
}

function AdminTransfersContent() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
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
      setError(null)
      const [tRes, pRes, cRes] = await Promise.all([
        fetch('/api/transfers').then((r) => r.json()),
        fetch('/api/players?limit=100').then((r) => r.json()),
        fetch('/api/clubs').then((r) => r.json()),
      ])
      setTransfers(tRes || [])
      setPlayers(pRes || [])
      setClubs(cRes || [])
    } catch {
      setError('Не удалось загрузить данные')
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
    try {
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
    } catch {
      alert('Ошибка подключения к серверу')
    }
  }

  async function deleteTransfer(id: string) {
    if (!confirm('Удалить трансфер?')) return
    try {
      const res = await fetch(`/api/transfers?id=${id}`, { method: 'DELETE', headers: authHeaders() })
      if (!res.ok) alert('Не удалось удалить трансфер')
      loadData()
    } catch {
      alert('Ошибка подключения к серверу')
    }
  }

  function selectTransfer(t: Transfer) {
    setEditing(t)
    setFormData({
      player_name: t.player_name,
      from_club: t.from_club,
      to_club: t.to_club,
      fee: String(t.fee || 0),
      type: t.type as 'transfer' | 'loan' | 'free',
      seasons: String(t.seasons || 1),
    })
    setOpen(true)
  }

  if (!ready) {
    return <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4"><p className="text-gray-500">Проверка доступа...</p></div>
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <IconShieldAlert size={48} className="mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-bold text-white mb-2">Ошибка загрузки</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <Button variant="primary" onClick={loadData} size="lg">
            <IconRotateCcw size={20} className="mr-2" />
            Попробовать снова
          </Button>
        </div>
      </div>
    )
  }

  if (loading) return <div className="min-h-screen bg-dark-900 flex items-center justify-center text-gray-500">Загрузка...</div>

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="px-6 py-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Управление трансферами</h1>
              <p className="text-gray-500 text-sm">Оформление переходов, аренд и свободных агентов</p>
            </div>
            <Button onClick={() => { setEditing(null); setFormData(EMPTY_FORM); setOpen(true) }} variant="primary">
              <IconPlus size={20} /> Добавить трансфер
            </Button>
          </div>

          <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-purple-900/30 bg-dark-900/50">
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Игрок</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Из клуба</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">В клуб</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Сумма</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Тип</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Дата</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/20">
                  {transfers.map((t) => (
                    <tr key={t.id} className="hover:bg-purple-900/10 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">{t.player_name}</td>
                      <td className="px-6 py-4 text-gray-400">{t.from_club}</td>
                      <td className="px-6 py-4 text-purple-400 font-medium">{t.to_club}</td>
                      <td className="px-6 py-4 text-gray-400 font-mono tabular-nums">{Number(t.fee || 0).toLocaleString('ru-RU')}€</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          'px-2 py-1 text-xs font-bold rounded border',
                          t.type === 'free' && 'bg-green-500/20 text-green-400 border-green-500/30',
                          t.type === 'loan' && 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                          t.type === 'transfer' && 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                        )}>
                          {t.type === 'free' ? 'Свободный' : t.type === 'loan' ? `Аренда (${t.seasons} с.)` : 'Трансфер'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">{t.date ? new Date(t.date).toLocaleDateString('ru-RU') : '—'}</td>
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
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        Трансферы не найдены. Добавьте первый.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur z-50 flex items-center justify-center" onClick={() => setOpen(false)}>
          <div className="bg-dark-800 border border-purple-600/50 rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white">{editing ? 'Редактировать трансфер' : 'Новый трансфер'}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><IconX size={24} /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); saveTransfer() }} className="space-y-4">
              <div>
                <label className="label-base">Имя игрока</label>
                <input
                  value={formData.player_name}
                  onChange={(e) => setFormData({ ...formData, player_name: e.target.value })}
                  className="input-base"
                  placeholder="Иван Иванов"
                  list="players-list"
                />
                <datalist id="players-list">
                  {players.map((p) => <option key={p.id} value={p.full_name} />)}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-base">Из клуба</label>
                  <select
                    value={formData.from_club}
                    onChange={(e) => setFormData({ ...formData, from_club: e.target.value })}
                    className="input-base appearance-none"
                  >
                    <option value="Свободный агент">Свободный агент</option>
                    {clubs.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-base">В клуб *</label>
                  <select
                    value={formData.to_club}
                    onChange={(e) => setFormData({ ...formData, to_club: e.target.value })}
                    className="input-base appearance-none"
                  >
                    {clubs.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-base">Сумма (€)</label>
                  <input
                    value={formData.fee}
                    onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                    type="number"
                    className="input-base"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="label-base">Тип</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'transfer' | 'loan' | 'free' })}
                    className="input-base appearance-none"
                  >
                    <option value="transfer">Трансфер</option>
                    <option value="loan">Аренда</option>
                    <option value="free">Свободный агент</option>
                  </select>
                </div>
              </div>
              {formData.type === 'loan' && (
                <div>
                  <label className="label-base">Сезонов аренды</label>
                  <input
                    value={formData.seasons}
                    onChange={(e) => setFormData({ ...formData, seasons: e.target.value })}
                    type="number"
                    min="1"
                    max="10"
                    className="input-base"
                    placeholder="1"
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