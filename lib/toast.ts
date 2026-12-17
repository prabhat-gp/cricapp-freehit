import { createStore } from './store'

export const toastStore = createStore<{ id: number; text: string } | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

export function showToast(text: string, ms = 1600) {
  clearTimeout(timer)
  toastStore.set({ id: Date.now(), text })
  timer = setTimeout(() => toastStore.set(null), ms)
}
