import type { Lifting } from '@/lib/lifting'
import clsx from 'clsx'
import { useEffect, useMemo, useRef, useState } from 'react'

const DAY = 864e5
const parse = (date: string) => new Date(`${date}T00:00:00Z`)
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString('en-US', { timeZone: 'UTC', ...options })
const monday = (date: Date) =>
  date.getTime() - ((date.getUTCDay() + 6) % 7) * DAY

// Everything is derived from the data it is given, so the server and the client
// render the same calendar
function buildLog(lifting: Lifting) {
  const days = new Map<string, Lifting['days'][number]>(lifting.days.map((day) => [day.date, day]))
  const first = parse(lifting.days[0].date)
  const synced = parse(lifting.syncedAt)
  const start = monday(first)
  const weekCount = Math.round((monday(synced) - start) / DAY / 7) + 1

  const weeks = Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const time = start + (week * 7 + weekday) * DAY
      return {
        date: iso(time),
        tracked: time >= first.getTime() && time <= synced.getTime(),
      }
    })
  )

  const monthLabels = weeks.reduce<{ week: number; text: string }[]>(
    (labels, week, index) => {
      const end = parse(week[6].date)
      const startsMonth = end.getUTCDate() <= 7
      if (!startsMonth && index !== 0) return labels
      const date = startsMonth ? end : parse(week[0].date)
      const withYear = index === 0 || date.getUTCMonth() === 0
      const previous = labels.at(-1)
      // Skip labels that would overlap the previous one or spill past the end
      const room = previous?.week === 0 ? 3 : 2
      if (previous && index - previous.week < room) return labels
      if (index >= weekCount - 1) return labels
      const text = format(date, {
        month: 'short',
        ...(withYear && { year: 'numeric' }),
      })
      return [...labels, { week: index, text }]
    },
    []
  )

  function describe(date: string) {
    const day = days.get(date)
    const parsed = parse(date)
    const when = format(parsed, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...(parsed.getUTCFullYear() !== synced.getUTCFullYear() && {
        year: 'numeric',
      }),
    })
    if (!day) return `${when} · rest`
    if (!day.focus) return `${when} · gym`
    return `${when} · ${day.focus} · ${day.sets} sets`
  }

  return { days, first, synced, weeks, monthLabels, describe }
}

export function WorkoutLog({ lifting }: { lifting: Lifting }) {
  const { days, first, synced, weeks, monthLabels, describe } = useMemo(
    () => buildLog(lifting),
    [lifting]
  )
  const plot = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean }>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [more, setMore] = useState({ older: false, newer: false })

  // The scroller is row-reverse, so it starts at the latest week without JS
  // and scrollLeft goes from 0 (latest) down to a negative number (oldest)
  const updateEdges = () => {
    const node = plot.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    const fromLatest = -node.scrollLeft
    setMore({ older: fromLatest < max - 1, newer: fromLatest > 1 })
  }

  useEffect(() => {
    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(plot.current!)
    return () => observer.disconnect()
  }, [])

  const page = (direction: -1 | 1) => {
    const node = plot.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollBy({
      left: direction * node.clientWidth * 0.8,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  const dateAt = (target: EventTarget) =>
    (target as HTMLElement).dataset.date ?? null

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const next = selected
      ? iso(parse(selected).getTime() + step * DAY)
      : lifting.syncedAt
    if (parse(next) < first || parse(next) > synced) return
    setSelected(next)
    plot.current
      ?.querySelector(`[data-date="${next}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  return (
    <div
      data-workout
      className="col-span-6 mt-2 text-white [--cell:16px] [--gap:5px] sm:[--cell:19px]"
    >
      <div className="flex items-baseline gap-4 mb-3.5">
        <h3
          id="workout-title"
          className="text-lg font-medium whitespace-nowrap text-white/75"
        >
          I also love lifting!
        </h3>
        <span
          aria-live="polite"
          className="min-w-0 text-xs truncate text-white/75 sm:text-[13px]"
        >
          {selected && describe(selected)}
        </span>
        <span
          className={clsx(
            'ml-auto text-xs whitespace-nowrap text-white/30 sm:text-[13px]',
            selected && 'max-sm:hidden'
          )}
        >
          last sync at {format(synced, { month: 'short', day: 'numeric' })}
        </span>
      </div>

      <div className="relative">
        <div
          ref={plot}
          data-plot
          tabIndex={0}
          role="img"
          aria-labelledby="workout-title"
          aria-describedby="workout-summary"
          className="flex flex-row-reverse p-[3px] -m-[3px] overflow-x-auto overflow-y-hidden rounded cursor-grab overscroll-x-contain active:cursor-grabbing select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
          onScroll={updateEdges}
          onKeyDown={onKeyDown}
          onBlur={() => setSelected(null)}
          onClick={(event) => setSelected(dateAt(event.target))}
          onPointerDown={(event) => {
            if (event.pointerType !== 'mouse') return
            drag.current = {
              x: event.clientX,
              left: event.currentTarget.scrollLeft,
              moved: false,
            }
          }}
          onPointerMove={(event) => {
            const state = drag.current
            if (!state) return
            const distance = event.clientX - state.x
            if (!state.moved && Math.abs(distance) < 4) return
            state.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.scrollLeft = state.left - distance
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onPointerOver={(event) => {
            const date = dateAt(event.target)
            if (event.pointerType === 'mouse' && date) setSelected(date)
          }}
          onPointerLeave={(event) => {
            drag.current = null
            if (event.pointerType === 'mouse') setSelected(null)
          }}
        >
          <div className="shrink-0">
            <div className="relative h-6" aria-hidden>
              {monthLabels.map((label) => (
                <span
                  key={label.week}
                  className="absolute top-0 text-xs leading-none whitespace-nowrap text-white/40 tabular-nums"
                  style={{
                    left: `calc(${label.week} * (var(--cell) + var(--gap)))`,
                  }}
                >
                  {label.text}
                </span>
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-[repeat(7,var(--cell))] auto-cols-[var(--cell)] gap-[var(--gap)]">
              {weeks.flat().map(({ date, tracked }) => (
                <span
                  key={date}
                  data-date={tracked ? date : undefined}
                  className={clsx(
                    'rounded',
                    !tracked && 'bg-white/[0.018]',
                    tracked &&
                      (date === selected
                        ? 'bg-white/95 shadow-[0_0_0_1.5px_#0E0F11,0_0_0_2.5px_rgba(255,255,255,0.6)]'
                        : days.has(date)
                          ? 'bg-white/40'
                          : 'bg-white/[0.045]')
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <EdgeHint side="left" show={more.older} onClick={() => page(-1)} />
        <EdgeHint side="right" show={more.newer} onClick={() => page(1)} />
      </div>

      <p id="workout-summary" className="sr-only">
        {days.size} gym days from{' '}
        {format(first, { month: 'long', year: 'numeric' })} to{' '}
        {format(synced, { month: 'long', day: 'numeric', year: 'numeric' })}.
        Use arrow keys to read individual days.
      </p>
      <p className="mt-[18px] text-[13px] leading-normal text-white/55">
        Each bright square is a day I went to the gym.
      </p>
    </div>
  )
}

function EdgeHint({
  side,
  show,
  onClick,
}: {
  side: 'left' | 'right'
  show: boolean
  onClick: () => void
}) {
  const left = side === 'left'
  return (
    <>
      <div
        aria-hidden
        className={clsx(
          'absolute inset-y-0 w-12 pointer-events-none from-[#0E0F11] from-[22%] to-[#0E0F11]/0 transition-opacity duration-200 sm:w-[72px]',
          left ? '-left-1 bg-gradient-to-r' : '-right-1 bg-gradient-to-l',
          !show && 'opacity-0'
        )}
      />
      <button
        type="button"
        onClick={onClick}
        aria-label={left ? 'Older months' : 'Newer months'}
        className={clsx(
          // top = month label row + half of the 7-row grid
          'absolute top-[calc(24px+(7*var(--cell)+6*var(--gap))/2)] -mt-3 flex items-center justify-center w-6 h-6 rounded-full border border-white/10 bg-[#0E0F11] text-white/55 transition-all duration-200 hover:text-white/90 hover:border-white/30 before:absolute before:-inset-2',
          left ? 'left-0' : 'right-0',
          !show && 'invisible opacity-0'
        )}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d={left ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6 4.5 9.5'} />
        </svg>
      </button>
    </>
  )
}
