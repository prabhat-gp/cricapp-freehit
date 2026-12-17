/**
 * FreeHit's own data model. Provider adapters (lib/providers/*) convert
 * CricketData.org / Sportmonks responses into these types; nothing else
 * in the app knows provider formats.
 */
export type Format = 'TEST' | 'ODI' | 'T20I'
export type MatchState = 'upcoming' | 'live' | 'complete'
export type BallKind = 'dot' | 'run' | 'four' | 'six' | 'wicket' | 'extra'

export interface Ball {
  over: string // "44.2"
  runs: number
  kind: BallKind
  label: string // what the chip shows: "•", "1", "4", "6", "W", "1wd"
  bowler: string
  batter: string
  text: string
}

export interface Innings {
  team: string // team code
  runs: number
  wickets: number
  overs: string
  declared?: boolean
}

export interface MatchSummary {
  id: string
  format: Format
  title: string // "3rd ODI"
  seriesId: string
  seriesName: string
  venue: string
  city: string
  startsAt: string // ISO 8601, UTC
  state: MatchState
  status: string // "Australia need 47 runs from 34 balls"
  teams: [string, string] // [home, away] team codes
  names?: Record<string, string> // team code → display name (providers know more teams than lib/teams.ts)
  innings: Innings[]
  winner?: string
  target?: number
  thisOver?: Ball[]
  winProb?: [number, number] // percentages, same order as teams
  updatedAt?: string // when this data was fetched from the provider
}

export interface BatterLine {
  name: string
  runs: number
  balls: number
  fours: number
  sixes: number
  dismissal?: string // absent = not out
  onStrike?: boolean
}

export interface BowlerLine {
  name: string
  balls: number
  maidens: number
  runs: number
  wickets: number
}

export interface FallOfWicket {
  score: number
  wicket: number
  batter: string
  over: string
}

export interface ScorecardInnings {
  team: string
  runs: number
  wickets: number
  overs: string
  batting: BatterLine[]
  extras: { total: number; detail: string }
  yetToBat: string[]
  fow: FallOfWicket[]
  bowling: BowlerLine[]
}

export interface MatchDetail extends MatchSummary {
  toss?: string
  umpires?: string
  playingXI?: Record<string, string[]>
  batters?: BatterLine[]
  bowler?: BowlerLine
  partnership?: { runs: number; balls: number }
  lastWicket?: string
  crr?: number
  rrr?: number
  scorecard: ScorecardInnings[]
  commentary: Ball[]
  worm?: { team: string; perOver: number[] }[] // cumulative runs after each over
}

export interface SeriesMatchRef {
  id: string
  title: string
  startsAt: string
  state: MatchState
  winner?: string
  result?: string
}

export interface Series {
  id: string
  name: string
  names?: Record<string, string>
  format: Format
  teams: [string, string]
  startDate: string
  endDate: string
  status: string // "Series level 1-1"
  matches: SeriesMatchRef[]
}
