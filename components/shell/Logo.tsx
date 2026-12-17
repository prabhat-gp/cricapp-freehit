import Link from 'next/link'

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="FreeHit home"
      className="flex min-h-11 items-center font-head text-[22px] font-extrabold tracking-tight classic:font-semibold"
    >
      Free<span className="text-aci">Hit</span>
    </Link>
  )
}
