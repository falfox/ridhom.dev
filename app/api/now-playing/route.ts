import { kv } from '@vercel/kv'

import { NextResponse } from 'next/server'

type SpotifyResponse = {
  is_playing: boolean
  progress_ms: number
  timestamp: number
  item: {
    name: string
    external_urls: {
      spotify: string
    }
    duration_ms: number
    artists: {
      name: string
    }[]
    album: {
      images: {
        url: string
      }[]
    }
  }
}

export type NowPlaying = {
  title: string
  url: string
  cover_img: string
  artist: string
  live: boolean
  timestamp: number
}

export const revalidate = 60 // seconds

export async function GET(): Promise<NextResponse> {
  return getNowPlaying(true)
}

async function getNowPlaying(canRefresh: boolean): Promise<NextResponse> {
  const token = await kv.get('spotify:token')

  if (!token)
    return NextResponse.json(
      { error: "Couldn't connect to Spotify." },
      { status: 401 }
    )

  const response = await fetch(
    'https://api.spotify.com/v1/me/player/currently-playing',
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-cache',
    }
  )

  if (response.status == 401) {
    if (canRefresh && (await refreshToken())) return getNowPlaying(false)

    return NextResponse.json(
      { error: "Couldn't refresh the Spotify connection." },
      { status: 502 }
    )
  }

  if (response.status == 204) {
    const data = ((await kv.hgetall('spotify:now-playing')) ??
      {}) as SpotifyResponse

    const nowPlaying = {
      title: data.item.name,
      live: data.is_playing,
      url: data.item.external_urls.spotify,
      cover_img: data.item.album.images[0].url,
      artist: data.item.artists.map((artist) => artist.name).join(', '),
      timestamp: data.timestamp,
    } satisfies NowPlaying

    return NextResponse.json({
      ...nowPlaying,
      live: false,
    })
  }

  const data = (await response.json()) as SpotifyResponse

  const nowPlaying = {
    title: data.item.name,
    live: data.is_playing,
    url: data.item.external_urls.spotify,
    cover_img: data.item.album.images[0].url,
    artist: data.item.artists.map((artist) => artist.name).join(', '),
    timestamp: data.timestamp,
  } satisfies NowPlaying

  kv.hset('spotify:now-playing', data)

  return NextResponse.json(nowPlaying satisfies NowPlaying)
}

const refreshToken = async (): Promise<boolean> => {
  const refreshToken = await kv.get<string>('spotify:refresh')
  const spotifyId = process.env.SPOTIFY_ID
  const spotifySecret = process.env.SPOTIFY_SECRET

  if (!refreshToken || !spotifyId || !spotifySecret) return false

  const response = await fetch(
    'https://accounts.spotify.com/api/token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${base64_encode(`${spotifyId}:${spotifySecret}`)}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
      cache: 'no-cache',
    }
  )

  if (!response.ok) {
    console.error('Spotify token refresh failed', {
      status: response.status,
      statusText: response.statusText,
      body: await response.text(),
    })
    return false
  }

  const data = (await response.json()) as { access_token?: unknown }

  if (typeof data.access_token !== 'string' || !data.access_token) {
    console.error('Spotify token refresh returned no access token', {
      status: response.status,
      body: data,
    })
    return false
  }

  await kv.set('spotify:token', data.access_token)

  return true
}

function base64_encode(str: string) {
  return Buffer.from(str).toString('base64')
}
