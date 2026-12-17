/**
 * Records real provider responses into tests/fixtures/ so adapters can be
 * built and tested offline without spending API quota.
 *
 *   node scripts/record.mjs <name> <cd|sm> <path-with-query>
 *
 * Skips the call if the fixture already exists. Keys are read from .env.local
 * and scrubbed from the saved output (CricketData echoes the key back).
 */
import fs from 'node:fs'

const env = Object.fromEntries(
  fs
    .readFileSync('.env.local', 'utf8')
    .split('\n')
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
)
const [name, provider, path] = process.argv.slice(2)
const out = `tests/fixtures/${name}.json`
if (fs.existsSync(out)) {
  console.log(`skip ${out} (already recorded)`)
  process.exit(0)
}
const key = provider === 'cd' ? env.CRICKETDATA_API_KEY : env.SPORTMONKS_API_TOKEN
const sep = path.includes('?') ? '&' : '?'
const url =
  provider === 'cd'
    ? `https://api.cricapi.com/v1/${path}${sep}apikey=${key}`
    : `https://cricket.sportmonks.com/api/v2.0/${path}${sep}api_token=${key}`
const res = await fetch(url)
let text = await res.text()
text = text.split(key).join('REDACTED')
const json = JSON.parse(text)
delete json.apikey
fs.writeFileSync(out, JSON.stringify(json, null, 1))
console.log(`${res.status} ${out} ${(text.length / 1024).toFixed(0)} KB`, json.info ? `hitsToday=${json.info.hitsToday}` : '')
