import 'server-only'
import { getRedis } from './redis'

/**
 * Call budgets so we never burn through a provider's plan.
 * CricketData reports its own usage (info.hitsToday / hitsLimit) on every
 * response, so we track that exactly. Sportmonks is counted per hour.
 */
export class QuotaError extends Error {}

const day = () => new Date().toISOString().slice(0, 10)
const hour = () => new Date().toISOString().slice(0, 13)

const cdState = { day: '', hits: 0, limit: Number(process.env.CRICKETDATA_DAILY_LIMIT ?? 100) }
const CD_RESERVE = 3

export async function cdCanSpend(cost: number) {
  const redis = getRedis()
  if (redis) {
    const s = await redis.get<typeof cdState>('fh:q:cd').catch(() => null)
    if (s && s.day === day()) Object.assign(cdState, s)
  }
  if (cdState.day !== day()) Object.assign(cdState, { day: day(), hits: 0 })
  // Expensive calls (scorecards) may only use the first 60% of the day, so the
  // 1-hit match list that keeps every score moving never runs dry.
  const cap = cost > 1 ? Math.floor(cdState.limit * 0.6) : cdState.limit - CD_RESERVE
  if (cdState.hits + cost > cap) {
    throw new QuotaError(`CricketData daily budget reached (${cdState.hits}/${cdState.limit})`)
  }
}

export async function cdRecordUsage(info: { hitsToday?: number; hitsLimit?: number } | undefined) {
  if (!info?.hitsToday) return
  Object.assign(cdState, {
    day: day(),
    hits: info.hitsToday,
    limit: info.hitsLimit ?? cdState.limit,
  })
  await getRedis()
    ?.set('fh:q:cd', cdState, { ex: 172800 })
    .catch(() => {})
}

const SM_LIMIT = Number(process.env.SPORTMONKS_HOURLY_LIMIT ?? 170)
const smMem = new Map<string, number>()

export async function smSpend(endpoint: string) {
  const key = `fh:q:sm:${endpoint}:${hour()}`
  const redis = getRedis()
  let n: number
  if (redis) {
    n = await redis.incr(key).catch(() => (smMem.get(key) ?? 0) + 1)
    if (n === 1) await redis.expire(key, 7200).catch(() => {})
  } else {
    n = (smMem.get(key) ?? 0) + 1
  }
  smMem.set(key, n)
  if (n > SM_LIMIT) throw new QuotaError(`Sportmonks hourly budget reached for ${endpoint}`)
}

export function quotaSnapshot() {
  return { cricketdata: { ...cdState } }
}
