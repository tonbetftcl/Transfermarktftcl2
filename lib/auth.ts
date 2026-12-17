import Cookies from 'js-cookie'

const TOKEN_KEY = 'ftcl2_admin_token'

export const ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin'
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

export function setToken(token: string) {
  Cookies.set(TOKEN_KEY, token, { expires: 7, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' })
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY)
}

export function removeToken() {
  Cookies.remove(TOKEN_KEY)
}

export function isAuthenticated(token?: string): boolean {
  const t = token || getToken()
  if (!t) return false
  try {
    // Simple check: token is base64 of "login:password"
    const decoded = Buffer.from(t, 'base64').toString('utf-8')
    return decoded === `${ADMIN_LOGIN}:${ADMIN_PASSWORD}`
  } catch {
    return false
  }
}

export function makeToken(): string {
  return Buffer.from(`${ADMIN_LOGIN}:${ADMIN_PASSWORD}`).toString('base64')
}

export function requireAuth(token: string | undefined): boolean {
  return isAuthenticated(token)
}
