'use client'

import { CommentaryFeed, CommentaryList } from '../CommentaryFeed'
import { useMatch } from '../MatchProvider'

const empty = (state: string) =>
  state === 'upcoming'
    ? 'Ball-by-ball commentary starts with the first ball.'
    : 'Ball-by-ball commentary isn’t available for this match on our current data plan.'

export function CommentaryTab() {
  const { m } = useMatch()
  if (!m.commentary.length) return <p className="card p-5 text-sm text-mu">{empty(m.state)}</p>
  return (
    <section className="card px-4 pt-3">
      <CommentaryFeed balls={m.commentary} />
    </section>
  )
}

/** Desktop right column. */
export function CommentaryPanel() {
  const { m } = useMatch()
  return (
    <section className="card sticky top-[calc(var(--top-h)+24px)] max-h-[calc(100dvh-var(--top-h)-48px)] overflow-y-auto px-4 pt-4">
      <h2 className="sec-title flex items-center gap-2">
        {m.state === 'live' && <span className="live-dot" />}
        {m.state === 'live' ? 'Live commentary' : 'Commentary'}
      </h2>
      {m.commentary.length ? (
        <CommentaryList balls={m.commentary.slice(0, 12)} />
      ) : (
        <p className="py-4 text-sm text-mu">{empty(m.state)}</p>
      )}
    </section>
  )
}
