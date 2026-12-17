'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV } from './nav'

/** Laptops and desktops: navigation moves into the top bar. */
export function TopNav() {
  const path = usePathname()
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
