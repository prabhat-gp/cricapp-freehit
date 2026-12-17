'use client'

import { useMounted } from '@/hooks/useMounted'

type Mode = 'time' | 'day-time' | 'full'

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString()
}

/**
 * Shows a time in the viewer's own time zone. The server (and first paint)
 * show UTC; the browser swaps in local time straight after hydration.
 */
export function LocalTime({ iso, mode = 'day-time' }: { iso: string; mode?: Mode }) {
  const mounted = useMounted()
  const d = new Date(iso)
  let text: string
  if (!mounted) {
    const utc = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
    text = mode === 'time' ? `${utc.split(', ')[1] ?? utc} GMT` : `${utc} GMT`
  } else {
    const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    if (mode === 'time') text = time
    else if (mode === 'full')
      text = d.toLocaleString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
      })
    else {
      const now = new Date()
      const tmr = new Date(now)
      tmr.setDate(now.getDate() + 1)
      const day = sameDay(d, now)
        ? 'Today'
        : sameDay(d, tmr)
          ? 'Tomorrow'
          : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
      text = `${day}, ${time}`
    }
  }
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  )
}
