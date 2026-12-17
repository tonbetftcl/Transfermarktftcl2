import { getSql } from '@/lib/db'

export default async function handler(req: any, res: any) {
  const sql = getSql()

  if (req.method === 'GET') {
    try {
      const transfers = await sql`SELECT * FROM transfers ORDER BY date DESC`
      return res.status(200).json(transfers)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    try {
      const { id, player_name, from_club, to_club, fee, type, seasons } = req.body
      if (id) {
        await sql`
          UPDATE transfers SET player_name=${player_name}, from_club=${from_club}, to_club=${to_club}, fee=${fee}, type=${type}, seasons=${seasons} WHERE id=${id}
        `
      } else {
        await sql`
          INSERT INTO transfers (player_name, from_club, to_club, fee, type, seasons, date)
          VALUES (${player_name}, ${from_club}, ${to_club}, ${fee}, ${type}, ${seasons}, NOW())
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
      await sql`DELETE FROM transfers WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
