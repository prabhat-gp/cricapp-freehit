'use client'

import { useQuery } from '@tanstack/react-query'

/**
 * Polls a JSON endpoint while the tab is visible. Starts from server-rendered
 * data and keeps it on screen during refetches, so there is never a spinner.
 */
export function useLive<T>(key: unknown[], url: string, initial: T, intervalMs: number | false) {
  const q = useQuery<T>({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const r = await fetch(url, { signal })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json()
    },
    initialData: initial,
    // Server data is a few seconds old at most: refetch on the normal interval, not immediately.
    staleTime: 5000,
    refetchInterval: intervalMs,
  })
  return { data: q.data ?? initial, isError: q.isError }
}
