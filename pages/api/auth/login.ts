import { getAdminCredentials, makeToken } from '@/lib/auth'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { login, password } = req.body || {}
  const expected = getAdminCredentials()

  if (login === expected.login && password === expected.password) {
    const token = makeToken()
    return res.status(200).json({ token })
  }

  return res.status(401).json({ error: 'Неверный логин или пароль' })
}
