'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { MatchDetail } from '@/lib/model'
import { useLive } from '@/hooks/useLive'

const POLL_MS = { live: 10_000, upcoming: 60_000, complete: false } as const

const Ctx = createContext<{ m: MatchDetail; failing: boolean } | null>(null)

/** One live copy of the match, shared by the score hero and every tab. */
export function MatchProvider({
  initial,
  children,
}: {
  initial: MatchDetail
  children: ReactNode
}) {
  const { data, isError } = useLive<MatchDetail>(
    ['match', initial.id],
    `/api/match/${initial.id}`,
    initial,
    POLL_MS[initial.state],
  )
  return <Ctx.Provider value={{ m: data, failing: isError }}>{children}</Ctx.Provider>
}

export function useMatch() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMatch outside MatchProvider')
  return v
}
