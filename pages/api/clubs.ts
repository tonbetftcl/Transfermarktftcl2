import { getSql } from '@/lib/db'
import { isAuthenticatedRequest } from '@/lib/auth'
import { validateBody, clubSchema, clubUpdateSchema } from '@/lib/validation'

export default async function handler(req: any, res: any) {
  let sql: any
  try {
    sql = getSql()
  } catch (e: any) {
    return res.status(500).json({ error: e.message })
  }

  if (req.method === 'GET') {
    try {
      const clubs = await sql`
        SELECT
          c.id,
          c.name,
          c.logo,
          c.budget::double precision AS budget,
          c.coach_name,
          COALESCE(SUM(p.price), 0)::double precision AS squad_value,
          COUNT(p.id)::int AS players_count
        FROM clubs c
        LEFT JOIN players p ON p.club_id = c.id
        GROUP BY c.id
        ORDER BY c.name ASC
      `
      return res.status(200).json(clubs)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    if (!isAuthenticatedRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    const validation = validateBody(req.body?.id ? clubUpdateSchema : clubSchema, req.body || {})
    if (!validation.success) {
      return res.status(400).json({ error: (validation as { error: string }).error })
    }
    try {
      const { id, name, logo, budget, coach_name } = validation.data
      const cleanLogo = logo && String(logo).trim() ? String(logo).trim() : null
      const cleanCoach = coach_name && String(coach_name).trim() ? String(coach_name).trim() : null

      if (id) {
        await sql`
          UPDATE clubs SET name=${name}, logo=${cleanLogo}, budget=${budget}, coach_name=${cleanCoach} WHERE id=${id}
        `
      } else {
        await sql`
          INSERT INTO clubs (name, logo, budget, coach_name) VALUES (${name}, ${cleanLogo}, ${budget}, ${cleanCoach})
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
      await sql`DELETE FROM clubs WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
