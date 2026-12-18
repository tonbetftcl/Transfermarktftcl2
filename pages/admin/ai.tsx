'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { authHeaders, checkSession } from '@/lib/auth'
import { IconBot, IconSend, IconCopy, IconX, IconShieldAlert, IconRotateCcw } from '@/components/Icons'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { motion } from 'framer-motion'

export default function AdminAI() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastUserMessage, setLastUserMessage] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    checkSession().then((ok) => {
      if (cancelled) return
      if (!ok) {
        router.replace('/admin/login')
        return
      }
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [router])

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(userMessage?: string) {
    const message = userMessage || input
    if (!message.trim()) return

    const userMsg = message
    if (!userMessage) setInput('')
    setLastUserMessage(userMsg)
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }])
    setLoading(true)

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ message: userMsg }),
      })
      const data = await res.json()
      if (res.ok && data.response) {
        setMessages((prev) => [...prev, { role: 'ai', text: data.response }])
      } else {
        setMessages((prev) => [...prev, { role: 'ai', text: `Ошибка: ${data.error || 'не удалось получить ответ от ИИ.'}` }])
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Ошибка подключения к серверу.' }])
    } finally {
      setLoading(false)
    }
  }

  function retryLastMessage() {
    if (lastUserMessage) {
      sendMessage(lastUserMessage)
    }
  }

  if (!ready) {
    return <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4"><p className="text-gray-500">Проверка доступа...</p></div>
  }

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="px-6 py-8 md:px-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                <IconBot size={24} className="text-purple-400" />
                ИИ-помощник ТМ
              </h1>
              <p className="text-gray-500 text-sm">
                Только для админа ТМ. Строго по теме FTCL-2. Автор: Загай (@fanziks)
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/20 border border-purple-600/30 text-xs text-purple-400 font-mono">
              [by @fanziks]
            </div>
          </div>

          {/* Chat area */}
          <div className="rounded-2xl border border-purple-900/40 bg-dark-800/50 p-1 h-[600px] flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <IconShieldAlert size={48} className="text-purple-600/30 mb-4" />
                  <p className="text-gray-500 max-w-sm">
                    Напишите запрос ИИ-помощнику. Например:<br />
                    «Сделай трансфер игрока Иван Иванов из Свободный агент в Фаворит FC, сумма 5000000€»<br />
                    «Удали клуб Динамо-М, вместо него поставь клуб Зенит-2»<br />
                    «Поменяй бюджет клуба Спартак-2 на 35000000€»
                  </p>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={cn(
                    'max-w-[85%] animate-fade-in',
                    msg.role === 'user' ? 'ml-auto' : 'mr-auto'
                  )}
                >
                  {msg.role === 'user' ? (
                    <div className="bg-purple-600/20 border border-purple-500/30 rounded-2xl p-4 text-white">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        AI
                      </div>
                      <div className="bg-dark-900 border border-purple-900/30 rounded-2xl p-4 text-gray-300">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">[by @fanziks]</span>
                          <span className="text-[10px] text-gray-500">Gemini · ИИ помощник Загая</span>
                        </div>
                        <div className="prose prose-sm text-gray-300 max-w-none whitespace-pre-wrap font-mono text-sm">
                          {msg.text}
                        </div>
                        {msg.text.includes('Ошибка') || msg.text.includes('недоступен') || msg.text.includes('Error') ? (
                          <div className="mt-3 flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={retryLastMessage}
                              disabled={loading}
                              className="flex items-center gap-1"
                            >
                              <IconRotateCcw size={14} /> Повторить
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(msg.text)
                              }}
                              className="flex items-center gap-1"
                            >
                              <IconCopy size={14} /> Скопировать
                            </Button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(msg.text)
                            }}
                            className="mt-2 text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                          >
                            <IconCopy size={14} /> Скопировать
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    AI
                  </div>
                  <div className="bg-dark-900 border border-purple-900/30 rounded-2xl p-4 flex items-center gap-2 text-gray-400 text-sm">
                    <motion.div
                      className="w-4 h-4 bg-purple-600 rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    ИИ пишет ответ...
                  </div>
                </div>
              )}
            </div>

            {/* Input area */}
            <div className="border-t border-purple-900/30 bg-dark-800/50 p-4">
              <form onSubmit={(e) => { e.preventDefault(); sendMessage() }} className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос ИИ-помощнику..."
                  className="flex-1 px-4 py-3 rounded-xl bg-dark-900/50 border border-purple-900/40 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-600 input-base"
                  disabled={loading}
                />
                <Button type="submit" variant="primary" isLoading={loading} disabled={loading} size="lg">
                  <IconSend size={20} />
                </Button>
              </form>
              <p className="mt-2 text-xs text-gray-500">
                ИИ не пишет код, не отвечает на вопросы о жизни и не меняет авторство сайта.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}