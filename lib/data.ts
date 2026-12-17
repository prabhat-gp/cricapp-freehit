import 'server-only'
/**
 * The only module pages and API routes call for data.
 * Real providers when keys are set; sample data when DATA_SOURCE=mock
 * (or no keys), so the UI can be developed without spending API calls.
 */
import { connection } from 'next/server'
import type { MatchDetail, MatchSummary, Series } from './model'
import { MATCH_DETAILS, MOCK_TODAY } from './mock/data'
import { seriesKey } from './format'

export { seriesKey }
import { allMatches, matchDetail, rank } from './providers'

const isMock = () =>
  process.env.DATA_SOURCE === 'mock' ||
  (!process.env.CRICKETDATA_API_KEY && !process.env.SPORTMONKS_API_TOKEN)

const DETAIL_ONLY = ['scorecard', 'commentary', 'playingXI', 'worm'] as const
const toSummary = (m: MatchDetail): MatchSummary => {
  const out: Partial<MatchDetail> = { ...m }
  for (const k of DETAIL_ONLY) delete out[k]
  return out as MatchSummary
}

export async function getAllMatches(): Promise<MatchSummary[]> {
  await connection()
  if (isMock())
    return Object.values(MATCH_DETAILS)
      .map(toSummary)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  return allMatches()
}

export async function getHome() {
  const all = await getAllMatches()
  const now = Date.now()
  const week = 7 * 86400e3
  return {
    live: all.filter((m) => m.state === 'live'),
    upcoming: all
      .filter((m) => m.state === 'upcoming' && +new Date(m.startsAt) - now < week)
      .sort((a, b) => rank(a) - rank(b) || a.startsAt.localeCompare(b.startsAt))
      .slice(0, 6),
    results: all
      .filter((m) => m.state === 'complete' && now - +new Date(m.startsAt) < week)
      .sort((a, b) => rank(a) - rank(b) || b.startsAt.localeCompare(a.startsAt))
      .slice(0, 6),
  }
}

export async function getMatch(id: string): Promise<MatchDetail | null> {
  await connection()
  if (isMock()) return MATCH_DETAILS[id] ?? null
  return matchDetail(id)
}

const ORDER = { live: 0, upcoming: 1, complete: 2 } as const

export async function getSeriesList(): Promise<Series[]> {
  const all = await getAllMatches()
  const groups = new Map<string, MatchSummary[]>()
  for (const m of all) {
    const k = seriesKey(m.seriesName)
    groups.set(k, [...(groups.get(k) ?? []), m])
  }
  return [...groups]
    .map(([k, ms]): Series => {
      ms.sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      const formats = [...new Set(ms.map((m) => m.format))]
      const done = ms.filter((m) => m.state === 'complete')
      const wins = (c: string) => done.filter((m) => m.winner === c).length
      const t = ms[0].teams
      const live = ms.some((m) => m.state === 'live')
      const names = Object.assign({}, ...ms.map((m) => m.names ?? {}))
      const status = live
        ? 'Live now'
        : done.length === 0
          ? `Starts ${new Date(ms[0].startsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}`
          : wins(t[0]) === wins(t[1])
            ? `Level ${wins(t[0])}-${wins(t[1])}`
            : `${names[wins(t[0]) > wins(t[1]) ? t[0] : t[1]] ?? ''} lead ${Math.max(wins(t[0]), wins(t[1]))}-${Math.min(wins(t[0]), wins(t[1]))}`
      return {
        id: k,
        name: ms[0].seriesName.replace(/,?\s*\d{4}(-\d{2,4})?$/, ''),
        format: formats.length === 1 ? formats[0] : ms[0].format,
        teams: t,
        names,
        startDate: ms[0].startsAt.slice(0, 10),
        endDate: ms.at(-1)!.startsAt.slice(0, 10),
        status,
        matches: refs(ms),
      }
    })
    .sort((a, b) => {
      const sa = Math.min(...a.matches.map((m) => ORDER[m.state]))
      const sb = Math.min(...b.matches.map((m) => ORDER[m.state]))
      return sa - sb || a.startDate.localeCompare(b.startDate)
    })
}

function refs(ms: MatchSummary[]): Series['matches'] {
  return ms.map((m) => ({
    id: m.id,
    title: m.title,
    startsAt: m.startsAt,
    state: m.state,
    winner: m.winner,
    result: m.state === 'complete' ? m.status : undefined,
  }))
}

export async function getSeries(id: string): Promise<Series | null> {
  return (await getSeriesList()).find((s) => s.id === id) ?? null
}

/** Today (UTC) for the fixtures strip; sample data is pinned to one day. */
export function today(): string {
  return isMock() ? MOCK_TODAY : new Date().toISOString().slice(0, 10)
}

/** Matches for the desktop side rail: everything live plus anything within a day and a half. */
export async function getRail(currentId: string): Promise<MatchSummary[]> {
  const all = await getAllMatches().catch(() => [])
  const now = Date.now()
  const window = 36 * 3600e3
  return all
    .filter(
      (x) =>
        x.state === 'live' || x.id === currentId || Math.abs(+new Date(x.startsAt) - now) < window,
    )
    .slice(0, 10)
}
