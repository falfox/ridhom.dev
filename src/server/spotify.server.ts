import { env } from 'cloudflare:workers'

export type NowPlaying = {
  title: string
  url: string
  cover_img: string
  artist: string
  live: boolean
  timestamp: number
}

type SpotifyResponse = {
  is_playing: boolean
  timestamp: number
  // null for ads, and without artists or album for podcast episodes
  item: {
    name: string
    external_urls: { spotify: string }
    artists?: { name: string }[]
    album?: { images: { url: string }[] }
  } | null
}

type Env = {
  SPOTIFY: {
    get(key: string): Promise<string | null>
    put(key: string, value: string): Promise<void>
  }
  SPOTIFY_ID?: string
  SPOTIFY_SECRET?: string
}

const TOKEN_KEY = 'spotify:token'
const REFRESH_KEY = 'spotify:refresh'
const LAST_PLAYED_KEY = 'spotify:now-playing'

const CACHE_MS = 30_000
// KV has a daily write limit, so an unchanged track is only re-saved this often
const RESAVE_MS = 10 * 60_000

let cache: { value: NowPlaying | null; expires: number } | undefined

export async function getNowPlaying(): Promise<NowPlaying | null> {
  if (cache && cache.expires > Date.now()) return cache.value

  let value: NowPlaying | null = null
  try {
    value = await loadNowPlaying()
  } catch (error) {
    console.error('Spotify now playing failed', error)
  }

  cache = { value, expires: Date.now() + CACHE_MS }
  return value
}

async function loadNowPlaying(): Promise<NowPlaying | null> {
  const { SPOTIFY: kv } = env as unknown as Env
  const saved = await kv.get(LAST_PLAYED_KEY)
  const lastPlayed = saved ? (JSON.parse(saved) as NowPlaying) : null
  const fallback = lastPlayed && { ...lastPlayed, live: false }

  let token = (await kv.get(TOKEN_KEY)) ?? (await refreshToken())
  if (!token) return fallback

  let response = await requestCurrentlyPlaying(token)
  if (response.status === 401) {
    token = await refreshToken()
    if (!token) return fallback
    response = await requestCurrentlyPlaying(token)
  }

  // 204 means nothing is playing
  if (response.status !== 200) return fallback

  const data = (await response.json()) as SpotifyResponse
  const { item } = data
  if (!item?.artists || !item.album) return fallback

  const nowPlaying: NowPlaying = {
    title: item.name,
    url: item.external_urls.spotify,
    cover_img: item.album.images[0]?.url ?? '',
    artist: item.artists.map((artist) => artist.name).join(', '),
    live: data.is_playing,
    timestamp: data.timestamp,
  }

  if (
    !lastPlayed ||
    lastPlayed.url !== nowPlaying.url ||
    nowPlaying.timestamp - lastPlayed.timestamp > RESAVE_MS
  ) {
    // A failed save must not hide the track we already have
    await kv.put(LAST_PLAYED_KEY, JSON.stringify(nowPlaying)).catch(console.error)
  }

  return nowPlaying
}

function requestCurrentlyPlaying(token: string) {
  return fetch('https://api.spotify.com/v1/me/player/currently-playing', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

async function refreshToken(): Promise<string | null> {
  const { SPOTIFY: kv, SPOTIFY_ID, SPOTIFY_SECRET } = env as unknown as Env
  const refresh = await kv.get(REFRESH_KEY)

  if (!refresh || !SPOTIFY_ID || !SPOTIFY_SECRET) return null

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${btoa(`${SPOTIFY_ID}:${SPOTIFY_SECRET}`)}`,
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refresh,
    }),
  })

  if (!response.ok) {
    console.error('Spotify token refresh failed', {
      status: response.status,
      body: await response.text(),
    })
    return null
  }

  const data = (await response.json()) as {
    access_token?: string
    refresh_token?: string
  }
  if (!data.access_token) return null

  await kv.put(TOKEN_KEY, data.access_token)
  if (data.refresh_token) await kv.put(REFRESH_KEY, data.refresh_token)

  return data.access_token
}
