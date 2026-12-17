'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { seg: '', label: 'Live' },
  { seg: '/scorecard', label: 'Scorecard' },
  { seg: '/commentary', label: 'Commentary' },
  { seg: '/info', label: 'Info' },
]

/** Each tab is a real URL, so a shared link opens that tab. */
export function MatchTabs({ id }: { id: string }) {
  const path = usePathname()
  const base = `/match/${id}`
  return (
    <nav aria-label="Match sections" className="mtabs hide-scrollbar">
      {TABS.map((t) => {
        const href = base + t.seg
        return (
          <Link
            key={t.label}
            href={href}
            className="mtab"
            aria-current={path === href ? 'page' : undefined}
            scroll={false}
          >
            {t.label}
          </Link>
        )
      })}
    </nav>
  )
}
