import { getSql } from '@/lib/db'
import { isAuthenticatedRequest } from '@/lib/auth'
import { validateBody, playerSchema, playerUpdateSchema } from '@/lib/validation'

function parseHistory(value: any): any[] {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

export default async function handler(req: any, res: any) {
  let sql: any
  try {
    sql = getSql()
  } catch (e: any) {
    return res.status(500).json({ error: e.message })
  }

  if (req.method === 'GET') {
    try {
      const { club_id, limit } = req.query
      let query = `
        SELECT
          p.id,
          p.full_name,
          p.position,
          p.price::double precision AS price,
          p.peak_price::double precision AS peak_price,
          p.club_id,
          p.age,
          p.price_history,
          p.club_history,
          c.name AS club_name
        FROM players p
        LEFT JOIN clubs c ON c.id = p.club_id
      `
      const params: any[] = []
      if (club_id) {
        query += ` WHERE p.club_id = $${params.length + 1}`
        params.push(club_id)
      }
      query += ` ORDER BY p.price DESC`
      if (limit) {
        query += ` LIMIT $${params.length + 1}`
        params.push(Math.min(1000, parseInt(limit) || 100))
      }
      const players = await sql(query, params)
      return res.status(200).json(players)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    if (!isAuthenticatedRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    const validation = validateBody(req.body?.id ? playerUpdateSchema : playerSchema, req.body || {})
    if (!validation.success) {
      return res.status(400).json({ error: (validation as { error: string }).error })
    }
    try {
      const { id, full_name, position, price, peak_price, club_id, age } = validation.data
      const cleanPosition = position.toUpperCase()
      const cleanPrice = Math.max(0, Math.round(Number(price) || 0))
      const cleanPeak = Math.max(0, Math.round(Number(peak_price) || 0))
      const cleanClub = club_id ? String(club_id) : null
      const cleanAge = age ? Math.max(0, Math.min(99, Math.round(Number(age)))) : null
      const today = new Date().toISOString().slice(0, 10)

      if (id) {
        const existingRes = await sql`SELECT price, peak_price, price_history FROM players WHERE id=${id}`
        const existing = existingRes[0]
        const oldPrice = existing ? Number(existing.price) : 0
        let newPeak = cleanPeak
        if (oldPrice && oldPrice > newPeak) newPeak = oldPrice
        if (cleanPrice > newPeak) newPeak = cleanPrice

        let history = parseHistory(existing?.price_history)
        if (existing && oldPrice !== cleanPrice) {
          history = [...history, { date: today, price: cleanPrice }]
        }

        await sql`
          UPDATE players SET
            full_name=${full_name},
            position=${cleanPosition},
            price=${cleanPrice},
            peak_price=${newPeak},
            club_id=${cleanClub},
            age=${cleanAge},
            price_history=${JSON.stringify(history)}::jsonb
          WHERE id=${id}
        `
      } else {
        if (!cleanClub) {
          return res.status(400).json({ error: 'Выберите клуб для игрока' })
        }
        const newPeak = Math.max(cleanPeak, cleanPrice)
        const history = [{ date: today, price: cleanPrice }]
        await sql`
          INSERT INTO players (full_name, position, price, peak_price, club_id, age, price_history)
          VALUES (${full_name}, ${cleanPosition}, ${cleanPrice}, ${newPeak}, ${cleanClub}, ${cleanAge}, ${JSON.stringify(history)}::jsonb)
        `
      }
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'DELETE') {
    if (!isAuthenticatedRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    try {
      const { id } = req.query
      if (!id) return res.status(400).json({ error: 'Не указан id' })
      await sql`DELETE FROM players WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
