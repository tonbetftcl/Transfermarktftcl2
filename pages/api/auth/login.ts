import { getSql } from '@/lib/db'
import { makeToken, isAuthenticated } from '@/lib/auth'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { login, password } = req.body

  const expectedLogin = process.env.ADMIN_LOGIN || 'admin'
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin123'

  if (login === expectedLogin && password === expectedPassword) {
    const token = makeToken()
    return res.status(200).json({ token })
  }

  return res.status(401).json({ error: 'Неверный логин или пароль' })
}
