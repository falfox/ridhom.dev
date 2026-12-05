import { createFileRoute } from '@tanstack/react-router'

const PLAYLIST =
  'https://open.spotify.com/playlist/6ccs74wYPfwnaEtARZ0nKI?si=6fdf12db02ea4a27&pt=435a78bb3644e5c9504b8d2509aed3df'

export const Route = createFileRoute('/weep')({
  server: {
    handlers: {
      GET: () => new Response(null, { status: 307, headers: { Location: PLAYLIST } }),
    },
  },
})
