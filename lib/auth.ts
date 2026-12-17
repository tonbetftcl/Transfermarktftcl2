import Cookies from 'js-cookie'

const TOKEN_KEY = 'ftcl2_admin_token'

// Cross-platform base64 helpers (work in Node.js, Cloudflare Workers, browsers)
function b64encode(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'utf-8').toString('base64')
  }
  // Cloudflare Workers / browsers: btoa expects latin1, so encode utf8 first
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function b64decode(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'base64').toString('utf-8')
  }
  const binary = atob(str)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export function getAdminCredentials() {
  return {
    login: process.env.ADMIN_LOGIN || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  }
}

// Kept for compatibility with existing imports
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
    const decoded = b64decode(t)
    const { login, password } = getAdminCredentials()
    return decoded === `${login}:${password}`
  } catch {
    return false
  }
}

export function makeToken(): string {
  const { login, password } = getAdminCredentials()
  return b64encode(`${login}:${password}`)
}

export function requireAuth(token: string | undefined): boolean {
  return isAuthenticated(token)
}

// Credentials for fetch headers on the client (works in any browser context)
export function authHeaders(): Record<string, string> {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'x-admin-token': token } : {}),
  }
}

// Client-side session check: ask the server to validate the token
export async function checkSession(): Promise<boolean> {
  if (!getToken()) return false
  try {
    const res = await fetch('/api/auth/verify', { headers: authHeaders() })
    return res.ok
  } catch {
    return false
  }
}

// Server-side: read token from the cookie or the x-admin-token header
export function getTokenFromRequest(req: any): string | undefined {
  const header = req.headers?.['x-admin-token']
  if (typeof header === 'string' && header) return header
  const cookieHeader: string = req.headers?.cookie || ''
  const match = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${TOKEN_KEY}=`))
  if (!match) return undefined
  return decodeURIComponent(match.slice(TOKEN_KEY.length + 1))
}

export function isAuthenticatedRequest(req: any): boolean {
  return isAuthenticated(getTokenFromRequest(req))
}
