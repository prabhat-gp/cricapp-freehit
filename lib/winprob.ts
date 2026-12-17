/**
 * A simple, transparent chase estimate for limited-overs cricket:
 * compares runs needed with what the batting side can usually still score
 * from the balls and wickets left. Not a betting model; shown as an estimate.
 */
export function chaseWinProb(
  format: 'ODI' | 'T20I',
  need: number,
  ballsLeft: number,
  wicketsLeft: number,
): number {
  if (need <= 0) return 100
  if (ballsLeft <= 0 || wicketsLeft <= 0) return 0
  const rate = format === 'T20I' ? 8.4 : 5.9 // typical runs per over late in an innings
  const resources = 0.3 + 0.7 * Math.min(1, wicketsLeft / 7)
  const expected = (ballsLeft / 6) * rate * resources
  const sd = 4 + Math.sqrt(ballsLeft) * (format === 'T20I' ? 1.6 : 1.9)
  const p = 1 / (1 + Math.exp(-((expected - need) / sd) * 1.7))
  return Math.round(Math.min(99, Math.max(1, p * 100)))
}
