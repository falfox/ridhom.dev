import { HeroSection } from '@/components/hero-section'
import { Icons } from '@/components/icons'
import {
  NowPlayingCard,
  NowPlayingCardPlaceholder,
} from '@/components/now-playing'
import Slider from '@/components/slider'
import { WorkoutLog } from '@/components/workout-log'
import { fetchLifting } from '@/server/lifting'
import { fetchNowPlaying } from '@/server/now-playing'
import { Await, createFileRoute } from '@tanstack/react-router'
import clsx from 'clsx'
import { Suspense } from 'react'

export const Route = createFileRoute('/')({
  // Spotify is not awaited, so the page streams without waiting for it; the
  // calendar is a cheap KV read and is needed for the server render
  loader: async () => ({
    nowPlaying: fetchNowPlaying(),
    lifting: await fetchLifting(),
  }),
  component: Page,
})

const techStack = [
  {
    category: 'Languages',
    items: ['TypeScript', 'PHP', 'Rust', 'Kotlin', 'Python'],
  },
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'TanStack', 'Inertia.js', 'Tailwind CSS', 'shadcn/ui', 'Vite'],
  },
  {
    category: 'Backend',
    items: ['Laravel', 'Node.js', 'Bun'],
  },
  {
    category: 'Mobile',
    items: ['React Native', 'Expo'],
  },
  {
    category: 'Data & Search',
    items: ['MySQL', 'PostgreSQL', 'Redis', 'Drizzle', 'Typesense'],
  },
  {
    category: 'Infra',
    items: ['Docker', 'Cloudflare Workers', 'Cloud Compute', 'PostHog'],
  },
  {
    category: 'Design & Testing',
    items: ['Figma', 'Remotion', 'Playwright', 'Vitest', 'Pest'],
  },
  {
    category: 'AI Tools',
    items: ['Claude Code', 'OpenCode', 'Antigravity', 'Codex', 'T3 Code'],
  },
]

const otherProjects = [
  {
    name: '99Masjid',
    description: 'Mosque management platform with TV displays, prayer times and event agendas',
    href: 'https://99masj.id',
  },
  {
    name: 'Mastermind Event',
    description: 'Website for MastermindEO, a community of event organizers',
    href: 'https://mastermindevent.id',
  },
  {
    name: 'BTTV Emotes for WhatsApp',
    description: 'Android app that turns BetterTTV emotes into WhatsApp stickers',
    href: 'https://play.google.com/store/apps/details?id=dev.ridhom.bttv_stickers',
  },
  {
    name: 'EZ Board',
    description: 'Android keyboard for sending BTTV, 7TV and FFZ emotes in any chat app',
    href: 'https://play.google.com/store/apps/details?id=dev.ridhom.ezboard',
  },
]

function Page() {
  const { nowPlaying, lifting } = Route.useLoaderData()

  return (
    <div className="antialiased text-white bg-[#0E0F11]">
      <HeroSection />
      <div className="border-b border-white/10" />

      <section className="relative top-0 w-full max-w-4xl px-4 pt-64 pb-8 mx-auto">
        <h2 className="pb-16 text-2xl font-semibold">Projects</h2>

        <article className="min-h-screen pb-4 bg-[#0E0F11] group">
          <a href="https://aoe.healthygamer.gg/search" target="_blank" rel="noopener noreferrer">
            <img
              src="/healthygamer-search.webp"
              alt="Healthy Gamer Search Project Preview"
              className="object-cover w-full duration-150 border border-gray-800 lg:scale-105 rounded-xl group-hover:scale-100"
            />

            <div className="relative py-8 space-y-3 ">
              <div className="pt-12 text-4xl font-bold">
                Healthy Gamer Search
                <LinkExternalIcon />
              </div>
              <div className="text-lg text-gray-300">
                Healthy Gamer team asked me to work on the video search for their own platform, with title and transcript search, video filters and timestamped matches
              </div>
              <div className="absolute right-0 flex space-x-3 top-4">
                <Badge>FULL STACK</Badge>
              </div>
            </div>
          </a>
        </article>

        <article className="min-h-screen pb-4 bg-[#0E0F11] group">
          <a href="https://hgsearch.ridhom.dev" target="_blank" rel="noopener">
            <img
              src="/hgsearch.webp"
              alt="HGSearch Project Preview"
              className="object-cover w-full duration-150 border border-gray-800 lg:scale-105 rounded-xl group-hover:scale-100"
            />

            <div className="relative py-8 space-y-3 ">
              <div className="pt-12 text-4xl font-bold">
                HG Video Search
                <LinkExternalIcon />
              </div>
              <div className="text-lg text-gray-300">
                Search 2,300+ HealthyGamerGG and Dr. K videos and VODs down to the second. Now with live suggestions, exact-phrase quotes and in-video search
              </div>
              <div className="absolute right-0 flex space-x-3 top-4">
                <Badge>UI DESIGN</Badge>
                <Badge>FRONTEND</Badge>
              </div>
            </div>
          </a>
        </article>

        <article className="min-h-screen pb-4 bg-[#0E0F11] group">
          <a href="https://mazender.id" target="_blank" rel="noopener noreferrer">
            <img
              src="/mazender.png"
              alt="Mazender Project Preview"
              className="object-cover w-full duration-150 border border-gray-800 lg:scale-105 rounded-xl group-hover:scale-100"
            />

            <div className="relative py-8 space-y-3">
              <div className="pt-12 text-4xl font-bold">
                Mazender
                <LinkExternalIcon />
              </div>
              <div className="text-lg text-gray-300">
                Chrome Extension for WhatsApp for Web that helps you send messages quickly and easily
              </div>
              <div className="absolute right-0 flex space-x-3 top-4">
                <Badge>UI DESIGN</Badge>
                <Badge>FULL STACK</Badge>
              </div>
            </div>
          </a>
        </article>

        <article className="pb-4 bg-[#0E0F11]">
          <img
            src="/showup.webp"
            alt="Showup Project Preview"
            className="object-cover w-full border border-gray-800 lg:scale-105 rounded-xl"
          />

          <div className="relative py-8 space-y-3">
            <div className="pt-12 text-4xl font-bold">Showup</div>
            <div className="text-lg text-gray-300">
              A gym habit app, with a mascot called Bolu that keeps you company
            </div>
            <div className="absolute right-0 flex space-x-3 top-4">
              <Badge>WIP</Badge>
            </div>
          </div>
        </article>

        <article className="pb-4 bg-[#0E0F11] group hidden">
          <a
            href="https://d2-leveling.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/d2-leveling.png"
              alt="Destiny 2 Leveling Tool Project Preview"
              className="object-cover w-full duration-150 border border-gray-800 lg:scale-105 rounded-xl group-hover:scale-100"
            />

            <div className="relative py-8 space-y-3 ">
              <div className="pt-12 text-4xl font-bold">
                Destiny 2 Leveling Tool
                <LinkExternalIcon />
              </div>
              <div className="text-lg text-gray-300">
                Help you minmax your overall Power Gear up to Pinnacle Cap
              </div>
              <div className="absolute right-0 flex space-x-3 top-4">
                <Badge>UI DESIGN</Badge>
                <Badge>FRONTEND</Badge>
              </div>
            </div>
          </a>
        </article>

        <div className="pt-16">
          <h3 className="pb-4 text-xl font-semibold">Other Projects</h3>
          <ul className="border-y divide-y border-white/10 divide-white/10">
            {otherProjects.map(({ name, description, href }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-5 group sm:flex sm:items-baseline sm:gap-8"
                >
                  <div className="text-lg font-medium shrink-0 sm:w-72">
                    {name}
                    <LinkExternalIcon />
                  </div>
                  <div className="text-gray-400">{description}</div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-64">
        <div className="w-full max-w-4xl px-4 py-8 mx-auto">
          <h2 className="text-2xl font-semibold">Tech Stack &amp; Tools</h2>
        </div>
        <div className="border-y border-white/10 bg-[#1A1A1A]/20">
          <dl className="w-full max-w-4xl px-4 mx-auto divide-y divide-white/10">
            {techStack.map(({ category, items }) => (
              <div
                key={category}
                className="py-6 space-y-2 sm:grid sm:grid-cols-4 sm:gap-8 sm:space-y-0"
              >
                <dt className="text-sm font-medium tracking-wider uppercase text-white/50 sm:pt-1">
                  {category}
                </dt>
                <dd className="flex flex-wrap text-lg gap-x-6 gap-y-2 text-white/90 sm:col-span-3">
                  {items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="min-h-screen">
        <div className="w-full max-w-4xl px-4 pt-8 pb-40 mx-auto sm:pb-56">
          <h2 className="pb-8 text-2xl font-semibold">My World</h2>

          <div className="grid grid-cols-6 gap-4 sm:gap-8">
            <a
              href="https://github.com/falfox"
              target="_blank"
              className={clsx(
                'flex flex-col items-center justify-center col-span-6 space-y-8 aspect-square sm:col-span-2 border rounded-lg border-white/10 bg-[#1A1A1A]/20 hover:bg-[#1A1A1A]/60'
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="w-12 h-12 text-white sm:w-16 sm:h-16"
              >
                <path
                  fill="currentColor"
                  d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                />
              </svg>
              <div className="text-xl font-semibold">GitHub</div>
            </a>
            <a
              href="https://x.com/falfoxdev"
              target="_blank"
              className={clsx(
                'flex flex-col items-center justify-center col-span-6 space-y-8 aspect-square sm:col-span-2 border rounded-lg border-white/10 bg-[#1A1A1A]/20 hover:bg-[#1A1A1A]/60 relative group'
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="w-12 h-12 text-white sm:w-16 sm:h-16"
              >
                <path
                  fill="currentColor"
                  d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
                />
              </svg>
              <div className="text-xl font-semibold">X</div>

              <div className="absolute inset-x-0 items-start hidden space-x-2 opacity-0 sm:flex -top-24 group-hover:opacity-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 19 43"
                  className="h-10"
                >
                  <path
                    fill="#fff"
                    d="M7.151.37A1 1 0 1 1 8.706 1.63L7.151.37Zm4.456 41.175a1 1 0 0 1-1.31.53l-8.285-3.517a1 1 0 0 1 .781-1.84l7.364 3.125 3.126-7.364a1 1 0 1 1 1.84.781l-3.516 8.285ZM8.706 1.629c-.245.303-.533.859-.814 1.713-.276.837-.526 1.895-.73 3.15-.41 2.507-.628 5.733-.542 9.403.17 7.342 1.557 16.377 4.994 24.884l-1.854.75C6.215 32.755 4.796 23.475 4.62 15.94c-.088-3.768.135-7.12.568-9.771.216-1.326.487-2.492.804-3.455.312-.946.692-1.766 1.16-2.344l1.554 1.258Z"
                  />
                </svg>
                <div className="font-semibold -translate-y-4">
                  SO MUCH NONSENSE <span className="text-2xl">🫣</span>
                </div>
              </div>
            </a>
            <a
              href="https://www.instagram.com/ridhoomm/"
              target="_blank"
              className={clsx(
                'flex flex-col items-center justify-center col-span-6 space-y-8 aspect-square sm:col-span-2 border rounded-lg border-white/10 bg-[#1A1A1A]/20 hover:bg-[#1A1A1A]/60'
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="w-12 h-12 text-white sm:w-16 sm:h-16"
              >
                <path
                  fill="currentColor"
                  d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913a5.885 5.885 0 0 0 1.384 2.126A5.868 5.868 0 0 0 4.14 23.37c.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558a5.898 5.898 0 0 0 2.126-1.384 5.86 5.86 0 0 0 1.384-2.126c.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913a5.89 5.89 0 0 0-1.384-2.126A5.847 5.847 0 0 0 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227a3.81 3.81 0 0 1-.899 1.382 3.744 3.744 0 0 1-1.38.896c-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421a3.716 3.716 0 0 1-1.379-.899 3.644 3.644 0 0 1-.9-1.38c-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 0 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"
                />
              </svg>
              <div className="text-xl font-semibold">Instagram</div>
            </a>

            <a
              href="https://www.bungie.net/7/en/User/Profile/3/4611686018494671832"
              target="_blank"
              className="relative col-span-6 overflow-hidden border rounded-lg aspect-video sm:aspect-auto sm:col-span-4 border-white/10"
            >
              <video
                src="https://r2.ridhom.dev/warlock.webm"
                controls={false}
                autoPlay
                loop
                muted
                className="absolute inset-0 object-cover w-full h-full pointer-events-none"
              />

              <div className="absolute inset-x-0 bottom-0 w-full h-24 bg-gradient-to-t from-black to-transparent" />
              <div className="absolute flex items-center bottom-4 left-4">
                <Icons.bungie className="w-12 h-12 mr-2 text-white" />
                <div className="text-4xl font-bold text-white drop-shadow-md">
                  FalFox#2847
                </div>
              </div>
            </a>
            <div className="flex flex-col col-span-6 gap-4 sm:gap-8 sm:col-span-2">
              <Suspense fallback={<NowPlayingCardPlaceholder />}>
                <Await promise={nowPlaying}>
                  {(data) => <NowPlayingCard data={data} />}
                </Await>
              </Suspense>

              <Slider />
            </div>

            <WorkoutLog lifting={lifting} />
          </div>
        </div>
      </section>
    </div>
  )
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg inline-flex px-3.5 py-2 text-xs  font-medium sm:text-sm text-white/90 border border-white/20">
      {children}
    </div>
  )
}

function LinkExternalIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="inline-block w-6 h-6 ml-2 transition-all duration-200 origin-bottom-left scale-95 opacity-0 group-hover:opacity-100 group-hover:scale-105"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
      />
    </svg>
  )
}
