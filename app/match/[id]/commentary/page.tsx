import { CommentaryFeed } from '@/components/match/CommentaryFeed'
import { getMatch } from '@/lib/data'

export default async function CommentaryTab({ params }: PageProps<'/match/[id]/commentary'>) {
  const m = (await getMatch((await params).id))!
  if (!m.commentary.length) {
    return (
      <p className="card p-5 text-sm text-mu">
        {m.state === 'upcoming'
          ? 'Ball-by-ball commentary starts with the first ball.'
          : 'No commentary for this match.'}
      </p>
    )
  }
  return (
    <section className="card px-4 pt-3">
      <CommentaryFeed balls={m.commentary} />
    </section>
  )
}
