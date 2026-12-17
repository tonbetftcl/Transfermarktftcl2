import { getSql } from '@/lib/db'

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { q } = req.query
  if (!q || !String(q).trim()) {
    return res.status(200).json([])
  }

  let sql: any
  try {
    sql = getSql()
    const term = `%${String(q).trim()}%`
    const clubs = await sql`SELECT id, name, logo, 'club' as type FROM clubs WHERE name ILIKE ${term} ORDER BY name ASC LIMIT 6`
    const players = await sql`SELECT id, full_name as name, NULL as logo, 'player' as type FROM players WHERE full_name ILIKE ${term} ORDER BY full_name ASC LIMIT 6`
    return res.status(200).json([...clubs, ...players])
  } catch (e: any) {
    return res.status(500).json({ error: e.message })
  }
}
