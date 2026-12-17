'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import { NAV } from './nav'

/** Laptops and desktops: navigation moves into the top bar. */
/** Rendered without an active item in the pre-built shell; the live one swaps in instantly. */
export function TopNav() {
  return (
    <Suspense fallback={<TopNavView path="" />}>
      <TopNavLive />
    </Suspense>
  )
}

function TopNavLive() {
  return <TopNavView path={usePathname()} />
}

function TopNavView({ path }: { path: string }) {
  return (
    <nav aria-label="Main" className="tnav hidden lg:flex">
      {NAV.map(({ href, label, active }) => (
        <Link
          key={href}
          href={href}
          className="tnav-item"
          aria-current={active(path) ? 'page' : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
