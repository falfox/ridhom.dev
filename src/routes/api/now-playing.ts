import { createFileRoute } from '@tanstack/react-router'
import { getNowPlaying } from '@/server/spotify.server'

export const Route = createFileRoute('/api/now-playing')({
  server: {
    handlers: {
      GET: async () => {
        const nowPlaying = await getNowPlaying()
        if (!nowPlaying) {
          return Response.json({ error: 'Nothing to show from Spotify.' }, { status: 404 })
        }
        return Response.json(nowPlaying)
      },
    },
  },
})
