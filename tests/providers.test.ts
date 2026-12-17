import { describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import cricScore from './fixtures/cd-cricscore.json'
import odi from './fixtures/cd-scorecard-odi.json'
import test from './fixtures/cd-scorecard-test.json'
import smFull from './fixtures/sm-fixture-full.json'
import smList from './fixtures/sm-fixtures-t20i.json'
import * as cd from '@/lib/providers/cricketdata'
import * as sm from '@/lib/providers/sportmonks'
import { seriesKey } from '@/lib/format'

describe('CricketData cricScore', () => {
  const list = cd.summariesFromCricScore(cricScore.data as cd.CdScoreRow[])
  it('keeps only senior men’s internationals', () => {
    expect(list.length).toBeGreaterThan(5)
    for (const m of list) {
      expect(Object.values(m.names!).join(' ')).not.toMatch(/Women|\bA\b|Lions|Districts|Hyderabad/)
    }
    expect(list.some((m) => m.seriesName.includes('Vijay Hazare'))).toBe(false)
  })
  it('parses scores, state, winner and format', () => {
    const m = list.find((x) => x.id === 'cd-09dba477-11e4-436f-888a-f50d835de2be')!
    expect(m.format).toBe('ODI')
    expect(m.state).toBe('complete')
    expect(m.winner).toBe('IND')
    expect(m.innings.map((i) => `${i.team} ${i.runs}/${i.wickets}`)).toEqual([
      'IND 397/8',
      'SL 301/10',
    ])
  })
  it('infers a Test from "Day 1" and normalises RSA → SA', () => {
    const m = list.find((x) => x.id.startsWith('cd-331337d2'))!
    expect(m.format).toBe('TEST')
    expect(m.teams).toEqual(['ENG', 'SA'])
    expect(m.state).toBe('live')
  })
})

describe('CricketData scorecard', () => {
  it('maps a finished ODI', () => {
    const d = cd.detailFromScorecard(odi.data as unknown as cd.CdScorecard)
    expect(d.title).toBe('2nd ODI')
    expect(d.seriesName).toBe('Sri Lanka tour of India, 2026')
    expect(d.venue).toBe('M. Chinnaswamy Stadium')
    expect(d.city).toBe('Bengaluru')
    expect(d.winner).toBe('IND')
    expect(d.scorecard).toHaveLength(2)
    expect(d.scorecard[0].team).toBe('IND')
    expect(d.scorecard[0].batting[0]).toMatchObject({ name: 'Rohit Sharma', runs: 179, balls: 122 })
    expect(d.toss).toBe('Sri Lanka won the toss and chose to bowl')
  })
  it('maps a live Test with batters at the crease', () => {
    const d = cd.detailFromScorecard(test.data as unknown as cd.CdScorecard)
    expect(d.state).toBe('live')
    expect(d.format).toBe('TEST')
    expect(d.innings[0]).toMatchObject({ team: 'NZ', runs: 240, wickets: 4 })
    expect(d.batters!.length).toBe(2)
  })
})

describe('Sportmonks', () => {
  it('maps fixture lists', () => {
    const l = (smList.data as unknown as sm.SmFixture[]).map((f) => sm.summaryFromFixture(f))
    expect(l[0].id).toBe('sm-72124')
    expect(l[0].teams).toEqual(['IRE', 'NPL'])
    expect(l[0].state).toBe('upcoming')
  })
  it('maps a full T20I with ball-by-ball', () => {
    const d = sm.detailFromFixture(smFull.data as unknown as sm.SmFixture)
    expect(d.title).toBe('1st T20I')
    expect(d.seriesName).toBe('Bangladesh tour of South Africa')
    expect(d.winner).toBe('SA')
    expect(d.innings.map((i) => `${i.team} ${i.runs}/${i.wickets} (${i.overs})`)).toEqual([
      'BAN 208/4 (20)',
      'SA 214/3 (19.3)',
    ])
    expect(d.scorecard[0].runs).toBe(208)
    const bat = d.scorecard[0].batting
    expect(bat.reduce((a, b) => a + b.runs, 0) + d.scorecard[0].extras.total).toBe(208)
    expect(bat[0].dismissal).toMatch(/^c .+ b .+/)
    expect(d.scorecard[0].fow.length).toBe(4)
    expect(d.playingXI!.SA).toHaveLength(11)
    expect(d.commentary[0].over).toBe('19.3')
    expect(d.commentary[0].kind).toBe('six')
    expect(d.worm![1].perOver.at(-1)).toBe(214)
    expect(d.toss).toMatch(/South Africa won the toss and chose to bowl/)
  })
})

describe('seriesKey', () => {
  it('matches the same series across providers', () => {
    expect(seriesKey('Bangladesh tour of South Africa, 2026')).toBe(
      seriesKey('Bangladesh tour of South Africa'),
    )
    expect(seriesKey('England tour of South Africa, 2026-27')).toBe('england-tour-of-south-africa')
  })
})

describe('CricketData quirks', () => {
  const list = cd.summariesFromCricScore(cricScore.data as cd.CdScoreRow[])
  it('treats 50-over qualifiers tagged "t20" as ODIs, including upcoming ones', () => {
    const q = list.filter((m) => m.seriesName.includes('Qualifier Play'))
    expect(q.length).toBeGreaterThan(5)
    expect(new Set(q.map((m) => m.format))).toEqual(new Set(['ODI']))
  })
  it('orders innings from the result text', () => {
    const m = list.find((x) => x.status === 'Kuwait won by 52 runs')!
    expect(m.innings.map((i) => i.team)).toEqual(['KUW', 'ITA'])
    const w = list.find((x) => x.status === 'Nepal won by 5 wkts')!
    expect(w.innings.map((i) => i.team)).toEqual(['CAN', 'NEP'])
  })
  it('does not call a match live before it starts', () => {
    expect(list.filter((m) => m.state === 'live').every((m) => m.innings.length > 0)).toBe(true)
  })
})

describe('Sportmonks window', () => {
  it('maps abandoned and upcoming fixtures', async () => {
    const w = (await import('./fixtures/sm-window.json')).data as unknown as sm.SmFixture[]
    const l = w.map((f) => sm.summaryFromFixture(f))
    expect(l[0]).toMatchObject({
      state: 'complete',
      status: 'No result',
      teams: ['SA', 'BAN'],
    })
    expect(l[1]).toMatchObject({ state: 'upcoming', teams: ['IND', 'SL'], title: '1st T20I' })
  })
})

describe('CricketData series formats', () => {
  const list = cd.summariesFromCricScore(cricScore.data as cd.CdScoreRow[])
  it('keeps a tagged T20I as T20I inside an ODI-heavy tour, and fills untagged ODIs', () => {
    const tour = list.filter((m) => m.seriesName.startsWith('Sri Lanka tour of India'))
    const byDay = Object.fromEntries(tour.map((m) => [m.startsAt.slice(0, 10), m.format]))
    expect(byDay['2026-12-22']).toBe('T20I')
    expect(byDay['2026-12-19']).toBe('ODI')
  })
})
