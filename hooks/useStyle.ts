'use client'

import { useSyncExternalStore } from 'react'
import { createStore } from '@/lib/store'
import { DEFAULT_STYLE, STYLE_COOKIE, STYLES, isStyleKey, type StyleKey } from '@/lib/styles'
import { showToast } from '@/lib/toast'

function readStyle(): StyleKey {
  const v = document.documentElement.dataset.style
  return isStyleKey(v) ? v : DEFAULT_STYLE
}

function subscribeStyle(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-style'] })
  return () => mo.disconnect()
}

/** The style currently applied to <html>. */
export function useStyle(): StyleKey {
  return useSyncExternalStore(subscribeStyle, readStyle, () => DEFAULT_STYLE)
}

function applyStyle(k: StyleKey) {
  document.documentElement.dataset.style = k
  document.cookie = `${STYLE_COOKIE}=${k}; path=/; max-age=31536000; samesite=lax`
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', STYLES[k].theme)
}

export interface Sweep {
  k: StyleKey
  x: number
  y: number
  out: boolean
}
export const sweepStore = createStore<Sweep | null>(null)
const timers: ReturnType<typeof setTimeout>[] = []

/**
 * Switch style. Plays the coloured sweep from `origin` (usually the Style
 * button); with reduced motion it switches instantly and confirms with a toast.
 */
export function switchStyle(k: StyleKey, origin?: { x: number; y: number }) {
  if (k === readStyle()) return
  timers.splice(0).forEach(clearTimeout)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    sweepStore.set(null)
    applyStyle(k)
    showToast(`${STYLES[k].label} style`)
    return
  }
  const x = origin?.x ?? window.innerWidth - 40
  const y = origin?.y ?? 30
  sweepStore.set({ k, x, y, out: false })
  timers.push(
    setTimeout(() => {
      applyStyle(k)
      sweepStore.set({ k, x, y, out: true })
    }, 540),
    setTimeout(() => sweepStore.set(null), 960),
  )
}
