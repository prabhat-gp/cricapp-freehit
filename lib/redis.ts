import { Redis } from '@upstash/redis'
import { redisConfig } from './env'

let client: Redis | null | undefined

/** Shared Upstash client, or null when Redis is not configured (e.g. a fresh local checkout). */
export function getRedis(): Redis | null {
  if (client !== undefined) return client
  const cfg = redisConfig()
  client = cfg ? new Redis({ url: cfg.url, token: cfg.token }) : null
  return client
}
