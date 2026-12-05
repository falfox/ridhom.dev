import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import appCss from '@/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'ridhom.dev — Ridho Maulana Akbar' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: 'https://fonts.cdnfonts.com/css/satoshi' },
      { rel: 'icon', href: '/favicon.ico' },
    ],
  }),
  component: Root,
  notFoundComponent: NotFound,
})

function Root() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen space-y-4 text-white bg-[#0E0F11]">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <a href="/" className="underline">
        Back home
      </a>
    </main>
  )
}
