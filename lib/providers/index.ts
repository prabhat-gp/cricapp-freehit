import 'server-only'
/**
 * Picks the provider per match and merges both into one list.
 * T20Is come from Sportmonks (free plan covers them, with ball-by-ball);
 * Tests and ODIs come from CricketData. If both list the same match,
 * Sportmonks wins for T20Is.
 */
import type { MatchDetail, MatchSummary } from '../model'
import { cached } from '../cache'
import { cdCanSpend, cdRecordUsage, smSpend } from '../quota'
import { FULL_MEMBERS } from '../teams'
import * as cd from './cricketdata'
import * as sm from './sportmonks'

const env = (k: string, d: number) => Number(process.env[k] ?? d)
const plan = process.env.CRICKETDATA_PLAN === 'paid' ? 'paid' : 'free'

/**
 * Refresh intervals (seconds). The free CricketData plan allows 100 hits a day
 * and a scorecard costs 10, so free intervals are long. Paid plans tighten them.
 */
export const TTL = {
  cdList: env('CD_LIST_TTL', plan === 'paid' ? 30 : 1800),
  cdScorecardLive: env('CD_SCORECARD_LIVE_TTL', plan === 'paid' ? 120 : 6 * 3600),
  cdScorecardDone: 7 * 86400,
  smLive: env('SM_LIVE_TTL', 30),
  smWindow: env('SM_WINDOW_TTL', 900),
  smDetailDone: 7 * 86400,
}

const cdHooks = { canSpend: cdCanSpend, record: cdRecordUsage }
const ymd = (d: Date) => d.toISOString().slice(0, 10)

async function cdList() {
  const r = await cached('cd:cricScore', TTL.cdList, async () =>
    cd.summariesFromCricScore(
      await cd.cdGet<cd.CdScoreRow[]>('cricScore', 1, cdHooks),
      new Date().toISOString(),
    ),
  )
  return r.value
}

async function smList() {
  const now = new Date()
  const from = new Date(now.getTime() - 4 * 86400e3)
  const to = new Date(now.getTime() + 10 * 86400e3)
  const window = await cached('sm:window', TTL.smWindow, async () =>
    (
      await sm.smGet<sm.SmFixture[]>(
        `fixtures?filter[league_id]=${sm.T20I_LEAGUE}&filter[starts_between]=${ymd(from)},${ymd(to)}&include=${sm.LIST_INCLUDES}`,
        smSpend,
      )
    ).map((f) => sm.summaryFromFixture(f, new Date().toISOString())),
  )
  const anyLive = window.value.some(
    (m) => m.state === 'live' || (m.state === 'upcoming' && +new Date(m.startsAt) < Date.now()),
  )
  if (!anyLive) return window.value
  const live = await cached('sm:live', TTL.smLive, async () =>
    (await sm.smGet<sm.SmFixture[]>(`livescores?include=${sm.LIST_INCLUDES}`, smSpend))
      .filter((f) => f.type === 'T20I')
      .map((f) => sm.summaryFromFixture(f, new Date().toISOString())),
  ).catch(() => null)
  const byId = new Map(window.value.map((m) => [m.id, m]))
  for (const m of live?.value ?? []) byId.set(m.id, m)
  return [...byId.values()]
}

const dupKey = (m: MatchSummary) => `${[...m.teams].sort().join('-')}:${m.startsAt.slice(0, 10)}`

export const rank = (m: MatchSummary) =>
  m.teams.every((t) => FULL_MEMBERS.has(t)) ? 0 : m.teams.some((t) => FULL_MEMBERS.has(t)) ? 1 : 2

/** Every international match we know about, both providers merged. Never throws if one provider works. */
export async function allMatches(): Promise<MatchSummary[]> {
  const [a, b] = await Promise.allSettled([smList(), cdList()])
  const smMatches = a.status === 'fulfilled' ? a.value : []
  const cdMatches = b.status === 'fulfilled' ? b.value : []
  if (a.status === 'rejected')
    console.warn('[providers] Sportmonks list failed:', a.reason?.message)
  if (b.status === 'rejected')
    console.warn('[providers] CricketData list failed:', b.reason?.message)
  if (a.status === 'rejected' && b.status === 'rejected')
    throw new Error('Both data providers are unavailable')
  const seen = new Set(smMatches.map(dupKey))
  const merged = [
    ...smMatches,
    ...cdMatches.filter((m) => !(m.format === 'T20I' && seen.has(dupKey(m)))),
  ]
  return merged.sort((x, y) => rank(x) - rank(y) || x.startsAt.localeCompare(y.startsAt))
}

export async function matchDetail(id: string): Promise<MatchDetail | null> {
  if (id.startsWith(sm.ID_PREFIX)) {
    const fid = id.slice(sm.ID_PREFIX.length)
    if (!/^\d+$/.test(fid)) return null
    const summary = (await smList().catch(() => [])).find((m) => m.id === id)
    // Finished matches never change: keep them for a week.
    const ttl = summary?.state === 'complete' ? TTL.smDetailDone : TTL.smLive
    const r = await cached(`sm:fx:${fid}`, ttl, async () =>
      sm.detailFromFixture(
        await sm.smGet<sm.SmFixture>(`fixtures/${fid}?include=${sm.DETAIL_INCLUDES}`, smSpend),
        new Date().toISOString(),
      ),
    )
    return r.value
  }
  if (id.startsWith(cd.ID_PREFIX)) {
    const mid = id.slice(cd.ID_PREFIX.length)
    if (!/^[0-9a-f-]{36}$/.test(mid)) return null
    const list = await cdList().catch(() => [])
    const summary = list.find((m) => m.id === id)
    // Upcoming matches: the list already has everything; don't spend 10 hits on an empty scorecard.
    if (summary?.state === 'upcoming') return { ...summary, scorecard: [], commentary: [] }
    const ttl = summary?.state === 'complete' ? TTL.cdScorecardDone : TTL.cdScorecardLive
    const r = await cached(`cd:sc:${mid}`, ttl, async () =>
      cd.detailFromScorecard(
        await cd.cdGet<cd.CdScorecard>(`match_scorecard?id=${mid}`, 10, cdHooks),
        new Date().toISOString(),
      ),
    )
    // The 1-hit list refreshes more often than the 10-hit scorecard: take the newer score and status from it.
    const d = r.value
    if (summary && summary.updatedAt && d.updatedAt && summary.updatedAt > d.updatedAt) {
      return {
        ...d,
        innings: summary.innings.length ? summary.innings : d.innings,
        status: summary.status || d.status,
        state: summary.state,
        winProb: summary.winProb ?? d.winProb,
      }
    }
    return d
  }
  return null
}
