import { getSql } from '@/lib/db'

export default async function handler(req: any, res: any) {
  const sql = getSql()

  if (req.method === 'GET') {
    try {
      const { club_id, limit } = req.query
      let query = `SELECT * FROM players`
      const params: any[] = []
      if (club_id) {
        query += ` WHERE club_id = $${params.length + 1}`
        params.push(club_id)
      }
      query += ` ORDER BY price DESC`
      if (limit) {
        query += ` LIMIT $${params.length + 1}`
        params.push(parseInt(limit))
      }
      const players = await sql(query, params)
      return res.status(200).json(players)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    try {
      const { id, full_name, position, price, peak_price, club_id } = req.body
      if (id) {
        await sql`
          UPDATE players SET full_name=${full_name}, position=${position}, price=${price}, peak_price=${peak_price}, club_id=${club_id} WHERE id=${id}
        `
      } else {
        await sql`
          INSERT INTO players (full_name, position, price, peak_price, club_id) VALUES (${full_name}, ${position}, ${price}, ${peak_price}, ${club_id})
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
      await sql`DELETE FROM players WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
