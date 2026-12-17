'use client'

import { useSyncExternalStore, type CSSProperties } from 'react'
import { sweepStore } from '@/hooks/useStyle'
import { STYLES } from '@/lib/styles'

const NAME_FONT = {
  floodlights: '700 30px var(--font-inter), sans-serif',
  classic: '600 32px var(--font-serif), Georgia, serif',
  pulse: '800 28px var(--font-unbounded), sans-serif',
} as const

/** Full-screen coloured circle that grows from the Style button into the new style. */
export function StyleSweep() {
  const s = useSyncExternalStore(sweepStore.subscribe, sweepStore.get, () => null)
  if (!s) return null
  const st = STYLES[s.k]
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-[100] ${s.out ? 'sweep-out' : ''}`}
      style={{ '--sx': `${s.x}px`, '--sy': `${s.y}px` } as CSSProperties}
    >
      <div className="sweep-layer" style={{ background: st.ac }} />
      <div className="sweep-layer second" style={{ background: st.bg }}>
        <span className="sweep-name" style={{ color: st.tx, font: NAME_FONT[s.k] }}>
          {st.label}
        </span>
      </div>
    </div>
  )
}
