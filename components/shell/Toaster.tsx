'use client'

import { useSyncExternalStore } from 'react'
import { toastStore } from '@/lib/toast'

export function Toaster() {
  const t = useSyncExternalStore(toastStore.subscribe, toastStore.get, () => null)
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-4"
      style={{ bottom: 'calc(var(--nav-space) + 8px)' }}
    >
      {t && (
        <p
          key={t.id}
          className="rounded-full border border-ln bg-sf2 px-4 py-2.5 text-sm font-semibold text-tx shadow-xl"
        >
          {t.text}
        </p>
      )}
    </div>
  )
}
