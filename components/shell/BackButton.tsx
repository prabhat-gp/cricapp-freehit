'use client'

import { useRouter } from 'next/navigation'
import { BackIcon } from '@/components/ui/Icons'

export function BackButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
      className="-ml-2 grid size-11 flex-none place-items-center rounded-full text-tx hoverable:hover:bg-sf2"
    >
      <BackIcon />
    </button>
  )
}
