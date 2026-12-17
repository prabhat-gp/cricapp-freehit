import 'server-only'
import { getRedis } from './redis'

/**
 * Request-driven cache: in-memory → Upstash Redis → provider.
 *
 * - Fresh data is served straight from memory (≤ 2 s old) or Redis.
 * - When data is older than `ttl`, ONE request takes a short Redis lock and
 *   refreshes from the provider; everyone else keeps getting the last copy.
 * - If the provider fails or the quota is spent, the last copy is served
 *   (marked stale) instead of an error. Users never see a blank screen.
 * - Without Redis (local dev) the memory layer does the whole job.
 */
interface Entry<T> {
  v: T
  at: number // ms epoch when fetched from the provider
}

const MEM_TTL_MS = 2000
const mem = new Map<string, Entry<unknown>>()
const inflight = new Map<string, Promise<Entry<unknown>>>()

export interface Cached<T> {
  value: T
  at: number
  stale: boolean
}

export async function cached<T>(
  key: string,
  ttlSec: number,
  fetcher: () => Promise<T>,
  opts: { keepSec?: number } = {},
): Promise<Cached<T>> {
  const ttl = ttlSec * 1000
  const keep = Math.max(opts.keepSec ?? 86400 * 3, ttlSec * 4)
  const redis = getRedis()
  const now = Date.now()

  let entry = mem.get(key) as Entry<T> | undefined
  const memFresh =
    entry && now - entry.at < ttl && (!redis || now - (entry as Entry<T>).at < MEM_TTL_MS)
  if (entry && memFresh) return { value: entry.v, at: entry.at, stale: false }

  if (redis) {
    try {
      const r = await redis.get<Entry<T>>(`fh:${key}`)
      if (r && (!entry || r.at > entry.at)) {
        entry = r
        mem.set(key, r)
      }
    } catch {
      /* Redis unreachable: carry on with memory */
    }
  }
  if (entry && now - entry.at < ttl) return { value: entry.v, at: entry.at, stale: false }

  // Stale or missing: refresh (deduplicated in this instance, locked across instances).
  let job = inflight.get(key) as Promise<Entry<T>> | undefined
  if (!job) {
    job = (async () => {
      if (redis && entry) {
        const got = await redis.set(`fh:lock:${key}`, 1, { nx: true, px: 8000 }).catch(() => 'OK')
        if (got !== 'OK') return entry // another instance is refreshing; serve last copy
      }
      const fresh: Entry<T> = { v: await fetcher(), at: Date.now() }
      mem.set(key, fresh)
      if (redis) await redis.set(`fh:${key}`, fresh, { ex: keep }).catch(() => {})
      return fresh
    })()
    inflight.set(key, job)
    job.finally(() => inflight.delete(key)).catch(() => {})
  }

  try {
    const e = await job
    return { value: e.v, at: e.at, stale: Date.now() - e.at >= ttl }
  } catch (err) {
    if (entry) return { value: entry.v, at: entry.at, stale: true }
    throw err
  }
}

/** For tests. */
export function _clearMemCache() {
  mem.clear()
}
