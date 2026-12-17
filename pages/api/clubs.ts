import { getSql } from '@/lib/db'

export default async function handler(req: any, res: any) {
  const sql = getSql()

  if (req.method === 'GET') {
    try {
      const clubs = await sql`SELECT * FROM clubs ORDER BY name ASC`
      return res.status(200).json(clubs)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    try {
      const { id, name, logo, budget, coach_name } = req.body
      if (id) {
        await sql`
          UPDATE clubs SET name=${name}, logo=${logo}, budget=${budget}, coach_name=${coach_name} WHERE id=${id}
        `
      } else {
        await sql`
          INSERT INTO clubs (name, logo, budget, coach_name) VALUES (${name}, ${logo}, ${budget}, ${coach_name})
        `
      }
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query
      await sql`DELETE FROM clubs WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
