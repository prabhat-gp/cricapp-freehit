'use client'

import { ScoreHero } from '../ScoreHero'
import { useMatch } from '../MatchProvider'

export function LiveHero() {
  const { m, failing } = useMatch()
  return <ScoreHero m={m} failing={failing} />
}
