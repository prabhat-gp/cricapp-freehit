import { getRedis } from '@/lib/redis'
import { providerKeys } from '@/lib/env'

/**
 * GET /api/health
 * Checks that Redis can be written and read, and reports (true/false only)
 * whether each provider key is present. Never returns key values.
 */
export async function GET() {
  const keys = providerKeys()
  const providers = { cricketdata: !!keys.cricketdata, sportmonks: !!keys.sportmonks }

  const redis = getRedis()
  if (!redis) {
    return Response.json({ ok: false, redis: 'not-configured', providers }, { status: 503 })
  }

  const started = Date.now()
  try {
    const stamp = new Date().toISOString()
    await redis.set('fh:health', stamp, { ex: 60 })
    const read = await redis.get<string>('fh:health')
    const ok = read === stamp
    return Response.json(
      { ok, redis: ok ? 'ok' : 'mismatch', redisMs: Date.now() - started, providers },
      { status: ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return Response.json({ ok: false, redis: 'error', message, providers }, { status: 500 })
  }
}
