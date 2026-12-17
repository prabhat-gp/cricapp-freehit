import type { BowlerLine, Format, Innings } from './model'

export const FORMAT_LABEL: Record<Format, string> = { TEST: 'Test', ODI: 'ODI', T20I: 'T20I' }

export function oversFromBalls(balls: number): string {
  return `${Math.floor(balls / 6)}${balls % 6 ? `.${balls % 6}` : ''}`
}

export function ballsFromOvers(overs: string): number {
  const [o, b = '0'] = overs.split('.')
  return Number(o) * 6 + Number(b)
}

export function economy(b: BowlerLine): string {
  return b.balls ? ((b.runs / b.balls) * 6).toFixed(2) : '0.00'
}

export function strikeRate(runs: number, balls: number): string {
  return balls ? ((runs / balls) * 100).toFixed(1) : '0.0'
}

export function scoreText(i: Innings): string {
  return `${i.runs}${i.wickets < 10 ? `/${i.wickets}` : ''}${i.declared ? 'd' : ''}`
}
