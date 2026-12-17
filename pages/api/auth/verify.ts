import { isAuthenticatedRequest } from '@/lib/auth'

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!isAuthenticatedRequest(req)) {
    return res.status(401).json({ authenticated: false })
  }
  return res.status(200).json({ authenticated: true })
}
