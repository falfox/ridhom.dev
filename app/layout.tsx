import { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react'
import 'tailwindcss/tailwind.css'

export const metadata: Metadata = {
  title: 'ridhom.dev — Ridho Maulana Akbar',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.cdnfonts.com/css/satoshi" rel="stylesheet" />
      </head>
      <Analytics />
      <body>{children}</body>
    </html>
  )
}
