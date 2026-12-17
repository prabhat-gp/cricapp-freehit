/**
 * The only module pages call for data. In Stage 1 it serves sample data;
 * in Stage 2 it switches to the cache + provider layer with the same API.
 */
import type { MatchDetail, MatchSummary, Series } from './model'
import { MATCH_DETAILS, MOCK_TODAY, SERIES_META } from './mock/data'

const DETAIL_ONLY = ['scorecard', 'commentary', 'playingXI', 'worm'] as const
const toSummary = (m: MatchDetail): MatchSummary => {
  const out: Partial<MatchDetail> = { ...m }
  for (const k of DETAIL_ONLY) delete out[k]
  return out as MatchSummary
}

const byStart = (a: MatchSummary, b: MatchSummary) => a.startsAt.localeCompare(b.startsAt)

export async function getAllMatches(): Promise<MatchSummary[]> {
  return Object.values(MATCH_DETAILS).map(toSummary).sort(byStart)
}

export async function getHome() {
  const all = await getAllMatches()
  return {
    live: all.filter((m) => m.state === 'live'),
    upcoming: all.filter((m) => m.state === 'upcoming').slice(0, 4),
    results: all
      .filter((m) => m.state === 'complete')
      .reverse()
      .slice(0, 4),
  }
}

export async function getMatch(id: string): Promise<MatchDetail | null> {
  return MATCH_DETAILS[id] ?? null
}

export async function getMatchIds(): Promise<string[]> {
  return Object.keys(MATCH_DETAILS)
}

export async function getSeriesList(): Promise<Series[]> {
  const all = await getAllMatches()
  return SERIES_META.map((s) => ({
    ...s,
    matches: all
      .filter((m) => m.seriesId === s.id)
      .map((m) => ({
        id: m.id,
        title: m.title,
        startsAt: m.startsAt,
        state: m.state,
        winner: m.winner,
        result: m.state === 'complete' ? m.status : undefined,
      })),
  }))
}

export async function getSeries(id: string): Promise<Series | null> {
  return (await getSeriesList()).find((s) => s.id === id) ?? null
}

/** "Today" for the fixtures strip. Sample data is pinned to one day. */
export function today(): string {
  return MOCK_TODAY
}
