'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV } from './nav'

/** Phones and tablets. Attached bar in Floodlights/Classic, floating pill in Pulse. */
export function BottomNav() {
  const path = usePathname()
  return (
    <nav aria-label="Main" className="bnav lg:hidden">
      <ul className="bnav-list">
        {NAV.map(({ href, label, Icon, active }) => {
          const on = active(path)
          return (
            <li key={href} className="contents">
              <Link href={href} className="bnav-item" aria-current={on ? 'page' : undefined}>
                <Icon />
                <span className="bnav-label">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
