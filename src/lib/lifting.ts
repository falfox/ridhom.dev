export type Lifting = {
  syncedAt: string
  days: { date: string; focus?: string; sets?: number }[]
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Narrows untrusted JSON (from KV) to the shape the calendar relies on. */
export function isLifting(value: unknown): value is Lifting {
  if (!value || typeof value !== 'object') return false
  const { syncedAt, days } = value as Partial<Lifting>
  if (typeof syncedAt !== 'string' || !DATE.test(syncedAt)) return false
  if (!Array.isArray(days) || days.length === 0) return false
  let previous = ''
  for (const day of days) {
    if (!day || typeof day.date !== 'string' || !DATE.test(day.date)) return false
    if (day.date <= previous) return false
    previous = day.date
    const hasFocus = day.focus !== undefined
    if (hasFocus !== (day.sets !== undefined)) return false
    if (hasFocus && (typeof day.focus !== 'string' || !Number.isInteger(day.sets))) return false
  }
  return days[days.length - 1].date === syncedAt
}
