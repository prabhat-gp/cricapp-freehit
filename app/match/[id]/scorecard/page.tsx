import { Scorecard } from '@/components/match/Scorecard'
import { getMatch } from '@/lib/data'

export default async function ScorecardTab({ params }: PageProps<'/match/[id]/scorecard'>) {
  const m = (await getMatch((await params).id))!
  if (!m.scorecard.length) {
    return (
      <p className="card p-5 text-sm text-mu">
        {m.state === 'upcoming'
          ? 'The scorecard appears once the match starts.'
          : 'The full scorecard isn’t available yet.'}
      </p>
    )
  }
  return <Scorecard innings={m.scorecard} />
}
