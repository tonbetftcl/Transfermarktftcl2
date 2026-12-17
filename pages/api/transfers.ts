import { getSql } from '@/lib/db'
import { isAuthenticatedRequest } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { validateBody, transferSchema, transferUpdateSchema } from '@/lib/validation'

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
      const transfers = await sql`
        SELECT
          id,
          player_name,
          from_club,
          to_club,
          fee::double precision AS fee,
          type,
          seasons,
          date
        FROM transfers
        ORDER BY date DESC
      `
      const normalized = transfers.map((t: any) => ({
        ...t,
        date: t.date ? new Date(t.date).toISOString() : null,
      }))
      return res.status(200).json(normalized)
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  if (req.method === 'POST') {
    if (!isAuthenticatedRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    const validation = validateBody(req.body?.id ? transferUpdateSchema : transferSchema, req.body || {})
    if (!validation.success) {
      return res.status(400).json({ error: (validation as { error: string }).error })
    }
    try {
      const { id, player_name, from_club, to_club, fee, type, seasons } = validation.data
      const cleanPlayer = player_name
      const cleanFrom = from_club || 'Свободный агент'
      const cleanTo = to_club
      const cleanFee = fee
      const cleanType = type
      const cleanSeasons = cleanType === 'loan' ? (seasons ?? 1) : null

      if (id) {
        await sql`
          UPDATE transfers SET
            player_name=${cleanPlayer},
            from_club=${cleanFrom},
            to_club=${cleanTo},
            fee=${cleanFee},
            type=${cleanType},
            seasons=${cleanSeasons}
          WHERE id=${id}
        `
        return res.status(200).json({ success: true })
      }

      await sql`
        INSERT INTO transfers (player_name, from_club, to_club, fee, type, seasons, date)
        VALUES (${cleanPlayer}, ${cleanFrom}, ${cleanTo}, ${cleanFee}, ${cleanType}, ${cleanSeasons}, NOW())
      `

      // Side effects: move the player to the new club and update budgets.
      // Failures here are logged and returned in response so admin knows about partial failure.
      let sideEffectError: string | null = null
      try {
        const playerRes = await sql`
          SELECT id, club_history FROM players WHERE LOWER(full_name) = LOWER(${cleanPlayer}) LIMIT 1
        `
        const player = playerRes[0]
        const destRes = await sql`SELECT id FROM clubs WHERE LOWER(name) = LOWER(${cleanTo}) LIMIT 1`
        const destClub = destRes[0]

        if (player) {
          const oldClubRes = await sql`SELECT id, name FROM clubs WHERE id = ${player.club_id || null} LIMIT 1`
          const oldClub = oldClubRes[0]
          let history = parseHistory(player.club_history)
          history = [...history, { name: cleanTo, years: `${formatDate(new Date())} — н.в.` }]
          await sql`
            UPDATE players SET club_id=${destClub?.id || null}, club_history=${JSON.stringify(history)}::jsonb WHERE id=${player.id}
          `

          if (cleanType !== 'free' && cleanFee > 0) {
            if (oldClub?.id) {
              await sql`UPDATE clubs SET budget = budget + ${cleanFee} WHERE id=${oldClub.id}`
            }
            if (destClub?.id) {
              await sql`UPDATE clubs SET budget = GREATEST(budget - ${cleanFee}, 0) WHERE id=${destClub.id}`
            }
          }
        }
      } catch (e: any) {
        sideEffectError = `Трансфер сохранён, но обновление игрока/бюджетов не удалось: ${e.message}`
      }

      return res.status(200).json({ success: true, warning: sideEffectError })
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
      await sql`DELETE FROM transfers WHERE id=${id}`
      return res.status(200).json({ success: true })
    } catch (e: any) {
      return res.status(500).json({ error: e.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
