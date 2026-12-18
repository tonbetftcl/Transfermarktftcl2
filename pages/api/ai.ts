import { askAI } from '@/lib/ai'
import { isAuthenticatedRequest } from '@/lib/auth'
import { getSql } from '@/lib/db'

async function loadContext(): Promise<string | undefined> {
  try {
    const sql = getSql()
    const [clubs, players, transfers] = await Promise.all([
      sql`SELECT name, budget::double precision AS budget, coach_name FROM clubs ORDER BY name ASC LIMIT 50`,
      sql`SELECT full_name, position, price::double precision AS price, c.name AS club FROM players p LEFT JOIN clubs c ON c.id = p.club_id ORDER BY price DESC LIMIT 100`,
      sql`SELECT player_name, from_club, to_club, fee::double precision AS fee, type, seasons FROM transfers ORDER BY date DESC LIMIT 30`,
    ])
    return JSON.stringify({ clubs, players, transfers })
  } catch {
    return undefined
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const { message } = req.body || {}
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Пустое сообщение' })
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY не настроен' })
  }

  try {
    const context = await loadContext()
    const text = await askAI(String(message), context)
    return res.status(200).json({ response: text })
  } catch (e: any) {
    console.error('[API AI] Error:', e)
    return res.status(500).json({ error: e.message || 'Ошибка ИИ' })
  }
}