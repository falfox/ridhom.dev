import fallback from '@/data/lifting.json'
import { isLifting, type Lifting } from '@/lib/lifting'
import { env } from 'cloudflare:workers'

export type { Lifting }

// Written by the gym-progress sync job; see its sync-to-site skill
const KEY = 'lifting'
const CACHE_MS = 60_000

type Env = { SPOTIFY: { get(key: string): Promise<string | null> } }

let cache: { value: Lifting; expires: number } | undefined

/**
 * The calendar data. KV holds the latest sync; the bundled snapshot is only a
 * fallback, so a missing, malformed or unreachable KV value never breaks the page.
 */
export async function getLifting(): Promise<Lifting> {
  if (cache && cache.expires > Date.now()) return cache.value

  let value: Lifting = fallback
  try {
    const saved = await (env as unknown as Env).SPOTIFY.get(KEY)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (isLifting(parsed)) value = parsed
      else console.error('lifting in KV is malformed, using the bundled snapshot')
    }
  } catch (error) {
    console.error('lifting KV read failed', error)
  }

  cache = { value, expires: Date.now() + CACHE_MS }
  return value
}
