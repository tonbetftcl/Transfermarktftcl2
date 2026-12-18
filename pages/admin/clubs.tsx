'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { IconPlus, IconTrash2, IconEdit3, IconSave, IconSearch, IconX, IconImage, IconShieldAlert, IconRotateCcw } from '@/components/Icons'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { authHeaders, checkSession } from '@/lib/auth'
import { ErrorBoundary } from '@/components/ErrorBoundary'

interface Club {
  id: string
  name: string
  logo?: string
  budget: number
  coach_name?: string
}

export default function AdminClubs() {
  return (
    <ErrorBoundary>
      <AdminClubsContent />
    </ErrorBoundary>
  )
}

function AdminClubsContent() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Club | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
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
      setError(null)
      const res = await fetch('/api/clubs')
      if (!res.ok) throw new Error('Failed to load clubs')
      const data = await res.json()
      setClubs(data || [])
    } catch (e: any) {
      setError(e.message || 'Не удалось загрузить клубы')
      setClubs([])
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    reset({ name: '', logo: '', budget: '0', coach_name: '' })
    setLogoPreview(null)
    setLogoFile(null)
    setOpen(true)
  }

  function selectClub(club: Club) {
    setEditing(club)
    reset({
      name: club.name,
      logo: club.logo || '',
      budget: String(club.budget ?? 0),
      coach_name: club.coach_name || '',
    })
    setLogoPreview(club.logo || null)
    setLogoFile(null)
    setOpen(true)
  }

  async function saveClub(data: any) {
    const body = {
      id: editing?.id,
      name: data.name,
      logo: data.logo || undefined,
      budget: parseInt(data.budget) || 0,
      coach_name: data.coach_name || undefined,
    }
    try {
      const res = await fetch('/api/clubs', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setOpen(false)
        setEditing(null)
        reset({ name: '', logo: '', budget: '0', coach_name: '' })
        setLogoPreview(null)
        setLogoFile(null)
        loadClubs()
      } else {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || 'Не удалось сохранить клуб')
      }
    } catch {
      alert('Ошибка подключения к серверу')
    }
  }

  async function deleteClub(id: string) {
    if (!confirm('Удалить клуб?')) return
    try {
      const res = await fetch(`/api/clubs?id=${id}`, { method: 'DELETE', headers: authHeaders() })
      if (!res.ok) alert('Не удалось удалить клуб')
      loadClubs()
    } catch {
      alert('Ошибка подключения к серверу')
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Выберите файл изображения')
      return
    }
    if (file.size > 500 * 1024) {
      alert('Файл слишком большой (макс. 500 KB)')
      return
    }

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      const maxSize = 512
      let { width, height } = img
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width
          width = maxSize
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height
          height = maxSize
        }
      }
      canvas.width = width
      canvas.height = height
      ctx?.drawImage(img, 0, 0, width, height)
      const dataUrl = canvas.toDataURL('image/webp', 0.8)
      setLogoPreview(dataUrl)
      setValue('logo', dataUrl)
    }
    img.src = URL.createObjectURL(file)
    setLogoFile(file)
  }

  function removeLogo() {
    setLogoPreview(null)
    setLogoFile(null)
    setValue('logo', '')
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
          <Button variant="primary" onClick={loadClubs} size="lg">
            <IconRotateCcw size={20} className="mr-2" />
            Повторить
          </Button>
        </div>
      </div>
    )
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
            <Button onClick={openCreate} variant="primary">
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
          <div className="bg-dark-800 border border-purple-600/50 rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white">{editing ? 'Редактировать клуб' : 'Новый клуб'}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><IconX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit(saveClub)} className="space-y-4">
              <div>
                <label className="label-base">Название клуба</label>
                <input
                  {...register('name')}
                  className="input-base"
                  placeholder="Название клуба"
                />
              </div>
              <div>
                <label className="label-base">Логотип</label>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center justify-center w-20 h-20 rounded-xl bg-dark-900/50 border border-purple-900/40 cursor-pointer overflow-hidden relative">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <IconImage size={24} className="text-gray-500" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </label>
                    <div className="flex-1 min-w-0">
                      <input
                        {...register('logo')}
                        className="input-base"
                        placeholder="https://example.com/logo.png или загрузите файл"
                        disabled={!!logoPreview}
                      />
                      {logoPreview && (
                        <Button type="button" variant="ghost" size="sm" onClick={removeLogo} className="mt-2">
                          Удалить логотип
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">Макс. 500 KB, автоматически сжимается до 512px (WebP)</p>
                </div>
              </div>
              <div>
                <label className="label-base">Бюджет (€)</label>
                <input
                  {...register('budget')}
                  type="number"
                  className="input-base"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="label-base">Главный тренер</label>
                <input
                  {...register('coach_name')}
                  className="input-base"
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