/**
 * CricketData.org (CricAPI v1) → FreeHit model.
 *
 * Costs on the free plan (measured): cricScore = 1 hit for ALL matches,
 * match_scorecard = 10 hits, series_info ≈ 1–2 hits. Ball-by-ball is not
 * available on the free plan, so CricketData matches have no commentary.
 */
import type {
  BatterLine,
  BowlerLine,
  Format,
  Innings,
  MatchDetail,
  MatchState,
  MatchSummary,
  ScorecardInnings,
} from '../model'
import { ballsFromOvers } from '../format'
import { isNationalSide, normCode } from '../teams'
import { chaseWinProb } from '../winprob'

const BASE = 'https://api.cricapi.com/v1'
export const ID_PREFIX = 'cd-'

// ── raw shapes (only the fields we use) ──────────────────────────────
export interface CdScoreRow {
  id: string
  dateTimeGMT: string
  matchType: string
  status: string
  ms: 'fixture' | 'live' | 'result'
  t1: string
  t2: string
  t1s: string
  t2s: string
  series: string
}
interface CdTeamInfo {
  name: string
  shortname?: string
}
interface CdScore {
  r: number
  w: number
  o: number
  inning: string
}
interface CdBat {
  batsman: { name: string }
  'dismissal-text'?: string
  r: number
  b: number
  '4s': number
  '6s': number
}
interface CdBowl {
  bowler: { name: string }
  o: number
  m: number
  r: number
  w: number
}
export interface CdScorecard {
  id: string
  name: string
  matchType?: string
  status: string
  venue: string
  dateTimeGMT: string
  teams: string[]
  teamInfo?: CdTeamInfo[]
  score?: CdScore[]
  tossWinner?: string
  tossChoice?: string
  matchWinner?: string
  scorecard?: { batting: CdBat[]; bowling: CdBowl[]; inning: string }[]
  matchStarted: boolean
  matchEnded: boolean
}
export interface CdInfo {
  hitsToday?: number
  hitsLimit?: number
}

// ── helpers ──────────────────────────────────────────────────────────
const iso = (gmt: string) => new Date(gmt.endsWith('Z') ? gmt : `${gmt}Z`).toISOString()

/** "England [ENG]" → { name, code } */
export function parseTeam(s: string): { name: string; code: string } {
  const m = s.match(/^(.*?)\s*\[([^\]]+)\]\s*$/)
  return m
    ? { name: m[1], code: normCode(m[2]) }
    : { name: s.trim(), code: normCode(s.trim().slice(0, 3)) }
}

/** "248/4 (58)" or "150/10 (50) & 200/3 (60)" → innings for that team */
export function parseScores(s: string, team: string): Innings[] {
  if (!s) return []
  return s.split('&').flatMap((part) => {
    const m = part.trim().match(/^(\d+)(?:\/(\d+))?(d)?\s*\(([\d.]+)\)/)
    return m
      ? [{ team, runs: +m[1], wickets: m[2] ? +m[2] : 10, overs: m[4], declared: !!m[3] }]
      : []
  })
}

export function inferFormat(matchType: string, ...hints: string[]): Format | null {
  const t = matchType.toLowerCase()
  if (t === 'test') return 'TEST'
  if (t === 'odi') return 'ODI'
  if (t === 't20') return 'T20I'
  const h = hints.join(' ')
  if (/\bTest\b|Day \d/i.test(h)) return 'TEST'
  if (/Cricket World Cup/i.test(h) && !/T20/i.test(h)) return 'ODI'
  if (/\bODI\b|One[- ]Day/i.test(h)) return 'ODI'
  if (/\bT20I?\b/i.test(h)) return 'T20I'
  return null
}

const STATE: Record<CdScoreRow['ms'], MatchState> = {
  fixture: 'upcoming',
  live: 'live',
  result: 'complete',
}
const MAX_BALLS: Partial<Record<Format, number>> = { ODI: 300, T20I: 120 }

/** Who batted first is not in cricScore; infer it from completed innings and the status text. */
function orderInnings(
  a: Innings[],
  b: Innings[],
  status: string,
  names: [string, string],
  format: Format,
): Innings[] {
  if (!a.length || !b.length || format === 'TEST') return [...a, ...b]
  // "X won by N runs" → X batted first; "X won by N wkts" → X batted second.
  const won = status.match(/^(.*?) won by \d+ (run|wkt|wicket)/i)
  if (won) {
    const aWon = won[1].toLowerCase() === names[0].toLowerCase()
    const aFirst = won[2].toLowerCase() === 'run' ? aWon : !aWon
    return aFirst ? [...a, ...b] : [...b, ...a]
  }
  const max = MAX_BALLS[format] ?? 0
  const done = (i: Innings) => i.wickets === 10 || ballsFromOvers(i.overs) >= max
  if (done(b[0]) && !done(a[0])) return [...b, ...a]
  if (new RegExp(`^${names[0]} need`, 'i').test(status)) return [...b, ...a]
  return [...a, ...b]
}

function chaseExtras(m: MatchSummary): Partial<MatchSummary> {
  if (m.state !== 'live' || m.format === 'TEST' || m.innings.length !== 2) return {}
  const [first, second] = m.innings
  const max = MAX_BALLS[m.format]!
  const need = first.runs + 1 - second.runs
  const left = max - ballsFromOvers(second.overs)
  const p = chaseWinProb(m.format, need, left, 10 - second.wickets)
  const chasingIdx = m.teams.indexOf(second.team)
  return {
    target: first.runs + 1,
    winProb: chasingIdx === 0 ? [p, 100 - p] : [100 - p, p],
  }
}

// ── cricScore: one call, every match ─────────────────────────────────
export function summariesFromCricScore(rows: CdScoreRow[], updatedAt?: string): MatchSummary[] {
  const out: MatchSummary[] = []
  const intl = rows.filter(
    (r) => isNationalSide(parseTeam(r.t1).name) && isNationalSide(parseTeam(r.t2).name),
  )
  // Format: CricketData's matchType is sometimes wrong (50-over qualifiers tagged "t20"),
  // so the overs actually bowled win, then the format seen elsewhere in the same series,
  // then the stated type and text hints.
  const byOvers = (r: CdScoreRow): Format | null => {
    const overs = [r.t1s, r.t2s].flatMap((x) => [...x.matchAll(/\(([\d.]+)\)/g)].map((m) => +m[1]))
    if (!overs.length) return null
    const max = Math.max(...overs)
    return max > 50 || /&/.test(r.t1s + r.t2s) ? 'TEST' : max > 20 ? 'ODI' : null
  }
  const seriesFormats = new Map<string, Set<Format>>()
  for (const r of intl) {
    const f = byOvers(r)
    if (f) seriesFormats.set(r.series, new Set([...(seriesFormats.get(r.series) ?? []), f]))
  }
  // Series where a match tagged "t20" was actually played over 50 overs: the tag is unreliable there.
  const mislabelled = new Set(
    intl.filter((r) => r.matchType === 't20' && byOvers(r) === 'ODI').map((r) => r.series),
  )
  for (const r of intl) {
    const a = parseTeam(r.t1)
    const b = parseTeam(r.t2)
    const only = seriesFormats.get(r.series)
    const stated = inferFormat(r.matchType, r.status, r.series)
    const trustSeries = !r.matchType || (r.matchType === 't20' && mislabelled.has(r.series))
    const format = byOvers(r) ?? (trustSeries && only?.size === 1 ? [...only][0] : null) ?? stated
    if (!format) continue
    // cricScore marks a match "live" shortly before it starts.
    const state = /^match starts/i.test(r.status) ? 'upcoming' : (STATE[r.ms] ?? 'upcoming')
    const ia = parseScores(r.t1s, a.code)
    const ib = parseScores(r.t2s, b.code)
    const m: MatchSummary = {
      id: ID_PREFIX + r.id,
      format,
      title: format === 'TEST' ? 'Test' : format,
      seriesId: '',
      seriesName: r.series,
      venue: '',
      city: '',
      startsAt: iso(r.dateTimeGMT),
      state,
      status: state === 'upcoming' ? '' : r.status,
      teams: [a.code, b.code],
      names: { [a.code]: a.name, [b.code]: b.name },
      innings: orderInnings(ia, ib, r.status, [a.name, b.name], format),
      winner: state === 'complete' ? winnerFrom(r.status, [a, b]) : undefined,
      updatedAt,
    }
    out.push({ ...m, ...chaseExtras(m) })
  }
  return out
}

function winnerFrom(status: string, teams: { name: string; code: string }[]) {
  return teams.find((t) => new RegExp(`^${t.name} won`, 'i').test(status))?.code
}

// ── scorecard: full detail for one match ─────────────────────────────
const cap = (s = '') => s.replace(/\b\w/g, (c) => c.toUpperCase())

export function detailFromScorecard(d: CdScorecard, updatedAt?: string): MatchDetail {
  const info: CdTeamInfo[] = d.teamInfo ?? d.teams.map((n) => ({ name: n }))
  const teams = info.map((t) => ({
    name: t.name,
    code: normCode(t.shortname ?? t.name.slice(0, 3)),
  }))
  const codeOf = (name = '') =>
    teams.find((t) => t.name.toLowerCase() === name.trim().toLowerCase())?.code ??
    teams.find((t) => name.toLowerCase().startsWith(t.name.toLowerCase()))?.code
  const parts = d.name.split(', ')
  const format = inferFormat(d.matchType ?? '', d.name, d.status) ?? 'ODI'
  const state: MatchState = d.matchEnded ? 'complete' : d.matchStarted ? 'live' : 'upcoming'
  const [venue, ...cityParts] = d.venue.split(', ').reverse()
  const city = venue
  const venueName = cityParts.reverse().join(', ') || d.venue

  // Innings team: "India Inning 1"; occasionally "Bahrain,Bhutan Inning 1" → the side that did not bat last.
  let prev: string | undefined
  const teamForInning = (label: string) => {
    const head = label.replace(/\s+inning\s+\d+$/i, '')
    const code = head.includes(',') ? teams.find((t) => t.code !== prev)?.code : codeOf(head)
    prev = code ?? prev
    return code ?? teams[0].code
  }
  const innings: Innings[] = (d.score ?? []).map((s) => ({
    team: teamForInning(s.inning),
    runs: s.r,
    wickets: s.w,
    overs: String(s.o),
  }))

  prev = undefined
  const scorecard: ScorecardInnings[] = (d.scorecard ?? []).map((inn, i) => {
    const team = innings[i]?.team ?? teamForInning(inn.inning)
    const batting: BatterLine[] = inn.batting.map((b) => {
      const txt = (b['dismissal-text'] ?? '').trim()
      const notOut = !txt || /^(batting|not out)$/i.test(txt)
      return {
        name: b.batsman.name,
        runs: b.r,
        balls: b.b,
        fours: b['4s'] ?? 0,
        sixes: b['6s'] ?? 0,
        dismissal: notOut ? undefined : txt,
      }
    })
    const bowling: BowlerLine[] = inn.bowling.map((b) => ({
      name: b.bowler.name,
      balls: ballsFromOvers(String(b.o)),
      maidens: b.m,
      runs: b.r,
      wickets: b.w,
    }))
    const tot = innings[i] ?? { runs: 0, wickets: 0, overs: '0' }
    const extras = Math.max(0, tot.runs - batting.reduce((a, b) => a + b.runs, 0))
    return {
      team,
      runs: tot.runs,
      wickets: tot.wickets,
      overs: tot.overs,
      batting,
      extras: { total: extras, detail: '' },
      yetToBat: [],
      fow: [],
      bowling,
    }
  })

  const names = Object.fromEntries(teams.map((t) => [t.code, t.name]))
  const last = scorecard.at(-1)
  const lastInn = innings.at(-1)
  const crr =
    lastInn && ballsFromOvers(lastInn.overs)
      ? +((lastInn.runs / ballsFromOvers(lastInn.overs)) * 6).toFixed(2)
      : undefined

  const m: MatchDetail = {
    id: ID_PREFIX + d.id,
    format,
    title: parts[1] ?? format,
    seriesId: '',
    seriesName: parts.slice(2).join(', '),
    venue: venueName,
    city,
    startsAt: iso(d.dateTimeGMT),
    state,
    status: d.status,
    teams: [teams[0].code, teams[1]?.code ?? '?'],
    names,
    innings,
    winner: d.matchWinner ? codeOf(d.matchWinner) : undefined,
    toss: d.tossWinner
      ? `${cap(d.tossWinner)} won the toss and chose to ${d.tossChoice}`
      : undefined,
    batters: state === 'live' ? last?.batting.filter((b) => !b.dismissal) : undefined,
    crr: state === 'live' ? crr : undefined,
    playingXI: Object.fromEntries(
      teams.map((t) => [
        t.code,
        [
          ...new Set(
            scorecard.flatMap((s) =>
              s.team === t.code ? s.batting.map((b) => b.name) : s.bowling.map((b) => b.name),
            ),
          ),
        ],
      ]),
    ),
    scorecard,
    commentary: [],
    updatedAt,
  }
  const extra = chaseExtras(m)
  if (extra.target && lastInn && m.format !== 'TEST') {
    const left = MAX_BALLS[m.format]! - ballsFromOvers(lastInn.overs)
    m.rrr = left > 0 ? +(((extra.target - lastInn.runs) / left) * 6).toFixed(2) : undefined
  }
  return { ...m, ...extra }
}

// ── network ──────────────────────────────────────────────────────────
export class ProviderError extends Error {}

export async function cdGet<T>(
  path: string,
  cost: number,
  hooks: { canSpend: (n: number) => Promise<void>; record: (i?: CdInfo) => Promise<void> },
) {
  const key = process.env.CRICKETDATA_API_KEY
  if (!key) throw new ProviderError('CRICKETDATA_API_KEY missing')
  await hooks.canSpend(cost)
  const sep = path.includes('?') ? '&' : '?'
  const res = await fetch(`${BASE}/${path}${sep}apikey=${key}`, {
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
  })
  const json = (await res.json()) as { status: string; data: T; info?: CdInfo; reason?: string }
  await hooks.record(json.info)
  if (json.status !== 'success')
    throw new ProviderError(`CricketData: ${json.reason ?? json.status}`)
  return json.data
}
