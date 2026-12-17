import { describe, expect, it } from 'vitest'
import { providerKeys, redisConfig } from '@/lib/env'

describe('redisConfig', () => {
  it('reads Upstash names', () => {
    expect(redisConfig({ UPSTASH_REDIS_REST_URL: 'u', UPSTASH_REDIS_REST_TOKEN: 't' })).toEqual({
      url: 'u',
      token: 't',
    })
  })
  it('falls back to Vercel KV names', () => {
    expect(redisConfig({ KV_REST_API_URL: 'u2', KV_REST_API_TOKEN: 't2' })).toEqual({
      url: 'u2',
      token: 't2',
    })
  })
  it('returns null when missing', () => {
    expect(redisConfig({ UPSTASH_REDIS_REST_URL: 'u' })).toBeNull()
  })
})

describe('providerKeys', () => {
  it('treats empty strings as missing', () => {
    expect(providerKeys({ CRICKETDATA_API_KEY: '', SPORTMONKS_API_TOKEN: 'x' })).toEqual({
      cricketdata: null,
      sportmonks: 'x',
    })
  })
})
