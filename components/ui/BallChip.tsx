import type { Ball } from '@/lib/model'

const SR: Record<Ball['kind'], string> = {
  dot: 'dot ball',
  run: 'runs',
  four: 'four',
  six: 'six',
  wicket: 'wicket',
  extra: 'extra',
}

export function BallChip({ ball, className = '' }: { ball?: Ball; className?: string }) {
  if (!ball) return <span className={`ball ${className}`} data-kind="empty" aria-hidden />
  const label =
    ball.kind === 'run' || ball.kind === 'extra' ? `${ball.label} ${SR[ball.kind]}` : SR[ball.kind]
  return (
    <span
      className={`ball ${className}`}
      data-kind={ball.kind}
      aria-label={`${ball.over}: ${label}`}
      role="img"
    >
      {ball.label}
    </span>
  )
}
