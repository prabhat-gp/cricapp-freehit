/**
 * Server-only configuration. Values come from .env.local (local) or
 * Vercel environment variables (deployed). Never import this from a client component.
 */
type Env = Record<string, string | undefined>

export function redisConfig(env: Env = process.env) {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  return url && token ? { url, token } : null
}

export function providerKeys(env: Env = process.env) {
  return {
    cricketdata: env.CRICKETDATA_API_KEY || null,
    sportmonks: env.SPORTMONKS_API_TOKEN || null,
  }
}
