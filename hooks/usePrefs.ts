'use client'

import { useSyncExternalStore } from 'react'
import { createStore } from '@/lib/store'

export interface Prefs {
  follows: string[]
  reminders: string[]
  alerts: Record<AlertKey, boolean>
  spoiler: boolean
}
export type AlertKey = 'wickets' | 'milestones' | 'start' | 'results' | 'close'

export const DEFAULT_PREFS: Prefs = {
  follows: [],
  reminders: [],
  alerts: { wickets: true, milestones: true, start: true, results: true, close: true },
  spoiler: false,
}

const KEY = 'fh-prefs'
const store = createStore<Prefs>(DEFAULT_PREFS)
let loaded = false

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw)
      store.set({ ...DEFAULT_PREFS, ...p, alerts: { ...DEFAULT_PREFS.alerts, ...p.alerts } })
    }
  } catch {
    /* corrupted or blocked storage: keep defaults */
  }
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      loaded = false
      load()
    }
  })
}

function subscribe(cb: () => void) {
  load()
  return store.subscribe(cb)
}

/** Preferences saved on this device (no accounts). */
export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, store.get, () => DEFAULT_PREFS)
}

export function updatePrefs(fn: (p: Prefs) => Prefs) {
  load()
  const next = fn(store.get())
  store.set(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked: keep in memory */
  }
}

export const toggleIn = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v]
