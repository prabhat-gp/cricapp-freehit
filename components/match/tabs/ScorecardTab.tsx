'use client'

import { Scorecard } from '../Scorecard'
import { useMatch } from '../MatchProvider'

export function ScorecardTab() {
  const { m } = useMatch()
  if (!m.scorecard.length) {
    return (
      <p className="card p-5 text-sm text-mu">
        {m.state === 'upcoming'
          ? 'The scorecard appears once the match starts.'
          : 'The full scorecard isn’t available yet.'}
      </p>
    )
  }
  return <Scorecard innings={m.scorecard} names={m.names} />
}
