/**
 * Sportmonks Cricket API v2.0 → FreeHit model.
 *
 * Free plan: T20 Internationals (league 3), Big Bash (5), CSA T20 (10);
 * 180 calls per hour per endpoint; full ball-by-ball. We use it for T20Is.
 */
import type {
  Ball,
  BallKind,
  BatterLine,
  BowlerLine,
  FallOfWicket,
  Innings,
  MatchDetail,
  MatchState,
  MatchSummary,
  ScorecardInnings,
} from '../model'
import { ballsFromOvers, oversFromBalls } from '../format'
import { normCode } from '../teams'
import { chaseWinProb } from '../winprob'
import { ProviderError } from './cricketdata'

const BASE = 'https://cricket.sportmonks.com/api/v2.0'
export const ID_PREFIX = 'sm-'
export const T20I_LEAGUE = 3
export const LIST_INCLUDES = 'localteam,visitorteam,runs,venue,stage'
export const DETAIL_INCLUDES =
  'localteam,visitorteam,runs,venue,stage,batting.batsman,bowling.bowler,scoreboards,balls.batsman,balls.bowler,balls.score,balls.batsmanout,lineup,tosswon,firstumpire,secondumpire,manofmatch'

// ── raw shapes ───────────────────────────────────────────────────────
interface SmTeam {
  id: number
  name: string
  code: string
}
interface SmPlayer {
  id: number
  fullname: string
  lastname?: string
  lineup?: { team_id: number; captain: boolean; wicketkeeper: boolean }
}
interface SmRun {
  team_id: number
  inning: number
  score: number
  wickets: number
  overs: number
}
interface SmScore {
  id: number
  name: string
  runs: number
  four: boolean
  six: boolean
  bye: number
  leg_bye: number
  noball: number
  noball_runs: number
  is_wicket: boolean
  ball: boolean
}
interface SmBall {
  ball: number
  scoreboard: string
  team_id: number
  batsman_id: number
  bowler_id: number
  batsmanout_id: number | null
  catchstump_id?: number | null
  runout_by_id?: number | null
  batsman?: SmPlayer
  bowler?: SmPlayer
  batsmanout?: SmPlayer | null
  score: SmScore
}
interface SmBatting {
  sort: number
  team_id: number
  active: boolean
  scoreboard: string
  player_id: number
  wicket_id: number | null
  ball: number
  score: number
  four_x: number
  six_x: number
  catch_stump_player_id: number | null
  runout_by_id: number | null
  bowling_player_id: number | null
  fow_score: number | null
  fow_balls: number | null
  batsman?: SmPlayer
}
interface SmBowling {
  sort: number
  team_id: number
  active: boolean
  scoreboard: string
  player_id: number
  overs: number
  medians: number
  runs: number
  wickets: number
  bowler?: SmPlayer
}
interface SmScoreboard {
  team_id: number
  type: 'extra' | 'total'
  scoreboard: string
  wide: number
  noball_runs: number
  bye: number
  leg_bye: number
  penalty: number
  total: number
  overs: number
  wickets: number
}
export interface SmFixture {
  id: number
  round: string | null
  type: string
  status: string
  note: string | null
  starting_at: string
  localteam_id: number
  visitorteam_id: number
  winner_team_id: number | null
  elected: string | null
  stage_id: number
  localteam?: SmTeam
  visitorteam?: SmTeam
  runs?: SmRun[]
  venue?: { name: string; city: string } | null
  stage?: { name: string } | null
  batting?: SmBatting[]
  bowling?: SmBowling[]
  scoreboards?: SmScoreboard[]
  balls?: SmBall[]
  lineup?: SmPlayer[]
  tosswon?: SmTeam | null
  firstumpire?: { fullname: string } | null
  secondumpire?: { fullname: string } | null
  manofmatch?: { fullname: string } | null
}

// ── mapping ──────────────────────────────────────────────────────────
const LIVE = /innings|break|int\.|stump|lunch|tea|dinner|delayed|review/i
export function stateOf(status: string): MatchState {
  if (status === 'NS') return 'upcoming'
  if (/^(finished|aban|cancl|postp)/i.test(status)) return 'complete'
  return LIVE.test(status) ? 'live' : 'complete'
}

const STATUS_TEXT: Record<string, string> = {
  'Aban.': 'Match abandoned',
  'Cancl.': 'Match cancelled',
  'Postp.': 'Match postponed',
}

const fmtOvers = (o: number) => oversFromBalls(ballsFromOvers(String(o)))

export function summaryFromFixture(f: SmFixture, updatedAt?: string): MatchSummary {
  const home = f.localteam!
  const away = f.visitorteam!
  const code = (id: number) => normCode(id === home.id ? home.code : away.code)
  const state = stateOf(f.status)
  const innings: Innings[] = [...(f.runs ?? [])]
    .sort((a, b) => a.inning - b.inning)
    .map((r) => ({
      team: code(r.team_id),
      runs: r.score,
      wickets: r.wickets,
      overs: fmtOvers(r.overs),
    }))
  const m: MatchSummary = {
    id: ID_PREFIX + f.id,
    format: 'T20I',
    title: f.round ?? 'T20I',
    seriesId: `${ID_PREFIX}stage-${f.stage_id}`,
    seriesName: f.stage?.name ?? 'T20 International',
    venue: f.venue?.name ?? '',
    city: f.venue?.city ?? '',
    startsAt: new Date(f.starting_at).toISOString(),
    state,
    status: f.note || STATUS_TEXT[f.status] || (f.status === 'NS' ? '' : f.status),
    teams: [normCode(home.code), normCode(away.code)],
    names: { [normCode(home.code)]: home.name, [normCode(away.code)]: away.name },
    innings,
    winner: f.winner_team_id ? code(f.winner_team_id) : undefined,
    updatedAt,
  }
  // Live chase: target, equation and an estimate.
  if (state === 'live' && innings.length === 2) {
    const [a, b] = innings
    const target = a.runs + 1
    const left = 120 - ballsFromOvers(b.overs)
    const need = target - b.runs
    const p = chaseWinProb('T20I', need, left, 10 - b.wickets)
    m.target = target
    m.winProb = m.teams[0] === b.team ? [p, 100 - p] : [100 - p, p]
    if (!f.note && need > 0) m.status = `${m.names![b.team]} need ${need} runs from ${left} balls`
  }
  return m
}

function ballKind(s: SmScore): { kind: BallKind; label: string; runs: number } {
  const runs = s.runs + (s.bye ?? 0) + (s.leg_bye ?? 0) + (s.noball_runs ?? 0)
  if (s.is_wicket) return { kind: 'wicket', label: 'W', runs }
  if (/wide/i.test(s.name))
    return { kind: 'extra', label: `${Math.max(1, runs)}wd`, runs: Math.max(1, runs) }
  if (s.noball) return { kind: 'extra', label: `${runs}nb`, runs: runs + 1 }
  if (s.leg_bye) return { kind: 'extra', label: `${s.leg_bye}lb`, runs }
  if (s.bye) return { kind: 'extra', label: `${s.bye}b`, runs }
  if (s.six) return { kind: 'six', label: '6', runs }
  if (s.four) return { kind: 'four', label: '4', runs }
  if (runs === 0) return { kind: 'dot', label: '•', runs }
  return { kind: 'run', label: String(runs), runs }
}

const overLabel = (b: number) => b.toFixed(1)

export function detailFromFixture(f: SmFixture, updatedAt?: string): MatchDetail {
  const base = summaryFromFixture(f, updatedAt)
  const players = new Map<number, SmPlayer>()
  for (const p of f.lineup ?? []) players.set(p.id, p)
  for (const b of f.balls ?? [])
    for (const p of [b.batsman, b.bowler, b.batsmanout]) if (p) players.set(p.id, p)
  for (const b of f.batting ?? []) if (b.batsman) players.set(b.batsman.id, b.batsman)
  for (const b of f.bowling ?? []) if (b.bowler) players.set(b.bowler.id, b.bowler)
  const full = (id?: number | null) => (id ? (players.get(id)?.fullname ?? '') : '')
  const short = (id?: number | null) => {
    const p = id ? players.get(id) : undefined
    return p?.lastname || p?.fullname || ''
  }
  const teamCode = (id: number) =>
    normCode(id === f.localteam!.id ? f.localteam!.code : f.visitorteam!.code)

  const balls = [...(f.balls ?? [])].sort(
    (a, b) => a.scoreboard.localeCompare(b.scoreboard) || a.ball - b.ball,
  )
  const wicketBall = new Map<number, SmBall>()
  for (const b of balls)
    if (b.score.is_wicket && b.batsmanout_id) wicketBall.set(b.batsmanout_id, b)

  const dismissal = (bt: SmBatting): string | undefined => {
    const wb = wicketBall.get(bt.player_id)
    if (!wb && !bt.wicket_id) return undefined
    const how = wb?.score.name ?? ''
    const bowler = short(bt.bowling_player_id ?? wb?.bowler_id)
    const fielder = short(bt.catch_stump_player_id ?? wb?.catchstump_id)
    if (/run out/i.test(how))
      return `run out (${short(bt.runout_by_id ?? wb?.runout_by_id) || 'fielder'})`
    if (/catch/i.test(how))
      return fielder && fielder !== bowler ? `c ${fielder} b ${bowler}` : `c & b ${bowler}`
    if (/lbw/i.test(how)) return `lbw b ${bowler}`
    if (/stump/i.test(how)) return `st ${fielder} b ${bowler}`
    if (/bowled|clean/i.test(how)) return `b ${bowler}`
    if (!wb) return bt.active ? undefined : bowler ? `b ${bowler}` : 'out'
    return how.toLowerCase()
  }

  const boards = [...new Set((f.batting ?? []).map((b) => b.scoreboard))].sort()
  const xi = new Map<string, SmPlayer[]>()
  for (const p of f.lineup ?? []) {
    const c = p.lineup ? teamCode(p.lineup.team_id) : ''
    xi.set(c, [...(xi.get(c) ?? []), p])
  }

  const scorecard: ScorecardInnings[] = boards.map((sb) => {
    const bat = (f.batting ?? []).filter((b) => b.scoreboard === sb).sort((a, b) => a.sort - b.sort)
    const team = teamCode(bat[0].team_id)
    const total = f.scoreboards?.find((s) => s.scoreboard === sb && s.type === 'total')
    const ex = f.scoreboards?.find((s) => s.scoreboard === sb && s.type === 'extra')
    const batting: BatterLine[] = bat.map((b) => ({
      name: full(b.player_id),
      runs: b.score,
      balls: b.ball,
      fours: b.four_x,
      sixes: b.six_x,
      dismissal: dismissal(b),
    }))
    const fow: FallOfWicket[] = bat
      .filter((b) => b.fow_balls && dismissal(b))
      .map((b) => ({
        score: b.fow_score ?? 0,
        wicket: 0,
        batter: short(b.player_id),
        over: String(b.fow_balls),
      }))
      .sort((a, b) => +a.over - +b.over)
      .map((w, i) => ({ ...w, wicket: i + 1 }))
    const bowling: BowlerLine[] = (f.bowling ?? [])
      .filter((b) => b.scoreboard === sb)
      .sort((a, b) => a.sort - b.sort)
      .map((b) => ({
        name: full(b.player_id),
        balls: ballsFromOvers(String(b.overs)),
        maidens: b.medians,
        runs: b.runs,
        wickets: b.wickets,
      }))
    const batted = new Set(bat.map((b) => b.player_id))
    const extrasTotal = ex ? ex.wide + ex.noball_runs + ex.bye + ex.leg_bye + ex.penalty : 0
    const detail = ex
      ? [
          ['b', ex.bye],
          ['lb', ex.leg_bye],
          ['w', ex.wide],
          ['nb', ex.noball_runs],
          ['p', ex.penalty],
        ]
          .filter(([, n]) => n)
          .map(([k, n]) => `${k} ${n}`)
          .join(', ')
      : ''
    return {
      team,
      runs: total?.total ?? 0,
      wickets: total?.wickets ?? 0,
      overs: total ? fmtOvers(total.overs) : '0',
      batting,
      extras: { total: extrasTotal, detail },
      yetToBat: (xi.get(team) ?? []).filter((p) => !batted.has(p.id)).map((p) => p.fullname),
      fow,
      bowling,
    }
  })

  // Commentary (newest first) and run curve from balls.
  const commentary: Ball[] = balls
    .map((b) => {
      const k = ballKind(b.score)
      const out = b.score.is_wicket ? ` OUT! ${full(b.batsmanout_id ?? b.batsman_id)}` : ''
      return {
        over: overLabel(b.ball),
        ...k,
        bowler: short(b.bowler_id),
        batter: short(b.batsman_id),
        text: `${b.score.name}.${out}`,
        _sb: b.scoreboard,
      }
    })
    .reverse()
    .map(({ _sb, ...rest }) => (void _sb, rest))

  const worm = boards.map((sb) => {
    const perOver: number[] = []
    let acc = 0
    for (const b of balls.filter((x) => x.scoreboard === sb)) {
      acc += ballKind(b.score).runs
      perOver[Math.floor(b.ball)] = acc
    }
    for (let i = 0; i < perOver.length; i++) perOver[i] ??= perOver[i - 1] ?? 0
    const team = scorecard.find((_, i) => boards[i] === sb)!.team
    // Align the curve's end with the official total (ball scores can miss penalty runs).
    const official = scorecard[boards.indexOf(sb)]?.runs
    if (official && perOver.length) perOver[perOver.length - 1] = official
    return { team, perOver }
  })

  const live = base.state === 'live'
  const curSb = boards.at(-1)
  const curBalls = balls.filter((b) => b.scoreboard === curSb)
  const lastBall = curBalls.at(-1)
  const thisOver = lastBall
    ? commentary
        .filter((c) => Math.floor(+c.over) === Math.floor(lastBall.ball))
        .slice(0, 10)
        .reverse()
    : undefined
  const sinceWicket: SmBall[] = []
  for (let i = curBalls.length - 1; i >= 0 && !curBalls[i].score.is_wicket; i--)
    sinceWicket.push(curBalls[i])
  const lastOut = [...curBalls].reverse().find((b) => b.score.is_wicket)
  const lastOutLine = lastOut
    ? (() => {
        const bt = (f.batting ?? []).find(
          (x) => x.player_id === lastOut.batsmanout_id && x.scoreboard === curSb,
        )
        return bt ? `${short(bt.player_id)} ${bt.score} (${bt.ball})` : undefined
      })()
    : undefined
  const cur = scorecard.at(-1)
  const curBat = (f.batting ?? []).filter((b) => b.scoreboard === curSb && b.active)
  const curBowl = (f.bowling ?? []).find((b) => b.scoreboard === curSb && b.active)
  const inn = base.innings.at(-1)
  const ballsDone = inn ? ballsFromOvers(inn.overs) : 0

  return {
    ...base,
    toss: f.tosswon
      ? `${f.tosswon.name} won the toss and chose to ${f.elected === 'batting' ? 'bat' : 'bowl'}`
      : undefined,
    umpires:
      [f.firstumpire?.fullname, f.secondumpire?.fullname].filter(Boolean).join(', ') || undefined,
    playingXI: Object.fromEntries(
      [...xi].map(([c, ps]) => [
        c,
        ps.map(
          (p) =>
            `${p.fullname}${p.lineup?.captain ? ' (c)' : ''}${p.lineup?.wicketkeeper ? ' †' : ''}`,
        ),
      ]),
    ),
    batters: live
      ? curBat.map((b) => ({
          ...cur!.batting.find((x) => x.name === full(b.player_id))!,
          onStrike: b.player_id === lastBall?.batsman_id,
        }))
      : undefined,
    bowler:
      live && curBowl
        ? {
            name: full(curBowl.player_id),
            balls: ballsFromOvers(String(curBowl.overs)),
            maidens: curBowl.medians,
            runs: curBowl.runs,
            wickets: curBowl.wickets,
          }
        : undefined,
    partnership: live
      ? {
          runs: sinceWicket.reduce((a, b) => a + ballKind(b.score).runs, 0),
          balls: sinceWicket.filter((b) => b.score.ball).length,
        }
      : undefined,
    lastWicket: live ? lastOutLine : undefined,
    crr: live && ballsDone ? +((inn!.runs / ballsDone) * 6).toFixed(2) : undefined,
    rrr:
      live && base.target && inn
        ? +(((base.target - inn.runs) / Math.max(1, 120 - ballsDone)) * 6).toFixed(2)
        : undefined,
    thisOver: live ? thisOver : undefined,
    scorecard,
    commentary: commentary.slice(0, 120),
    worm,
  }
}

// ── network ──────────────────────────────────────────────────────────
export async function smGet<T>(
  path: string,
  spend: (endpoint: string) => Promise<void>,
): Promise<T> {
  const token = process.env.SPORTMONKS_API_TOKEN
  if (!token) throw new ProviderError('SPORTMONKS_API_TOKEN missing')
  await spend(path.split(/[/?]/)[0])
  const sep = path.includes('?') ? '&' : '?'
  const res = await fetch(`${BASE}/${path}${sep}api_token=${token}`, {
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
  })
  if (!res.ok) throw new ProviderError(`Sportmonks HTTP ${res.status}`)
  const json = (await res.json()) as { data: T }
  return json.data
}
