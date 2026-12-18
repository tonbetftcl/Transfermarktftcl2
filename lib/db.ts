import { neon } from '@neondatabase/serverless'

// Neon serverless Postgres client (works in Node.js runtime on Render)
let sql: any = null

export function getSql() {
  if (!sql) {
    if (!process.env.NEON_DB_URL) {
      throw new Error('NEON_DB_URL is not defined in environment variables')
    }
    sql = neon(process.env.NEON_DB_URL)
  }
  return sql
}

// Helper to safely run queries
export async function dbQuery(text: string, params: any[] = []) {
  const client = getSql()
  return client(text, params)
}
