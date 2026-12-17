'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import { NAV } from './nav'

/** Phones and tablets. Attached bar in Floodlights/Classic, floating pill in Pulse. */
/** Rendered without an active item in the pre-built shell; the live one swaps in instantly. */
export function BottomNav() {
  return (
    <Suspense fallback={<BottomNavView path="" />}>
      <BottomNavLive />
    </Suspense>
  )
}

function BottomNavLive() {
  return <BottomNavView path={usePathname()} />
}

function BottomNavView({ path }: { path: string }) {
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
