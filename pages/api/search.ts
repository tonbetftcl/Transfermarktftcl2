import { getSql } from '@/lib/db'

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const sql = getSql()
  const { q } = req.query

  if (!q) {
    return res.status(200).json([])
  }

  try {
    const clubs = await sql`SELECT id, name, logo, 'club' as type FROM clubs WHERE name ILIKE ${`%${q}%`} LIMIT 6`
    const players = await sql`SELECT id, full_name as name, NULL as logo, 'player' as type FROM players WHERE full_name ILIKE ${`%${q}%`} LIMIT 6`

    const results = [...clubs, ...players]
    return res.status(200).json(results)
  } catch (e: any) {
    return res.status(500).json({ error: e.message })
  }
}
