'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { switchStyle, useStyle } from '@/hooks/useStyle'
import { STYLES, STYLE_KEYS, type StyleKey } from '@/lib/styles'
import { CheckIcon, ChevronDown } from '@/components/ui/Icons'

export function Swatch({ k, size = 22 }: { k: StyleKey; size?: number }) {
  const s = STYLES[k]
  const outer = k === 'pulse' ? s.ac : s.bg
  const inner = k === 'pulse' ? '#160602' : s.ac
  return (
    <span
      aria-hidden
      className="grid flex-none place-items-center rounded-full"
      style={{
        width: size,
        height: size,
        background: outer,
        boxShadow:
          k === 'classic'
            ? 'inset 0 0 0 1px #CFCFCB'
            : k === 'floodlights'
              ? 'inset 0 0 0 1px #2A303B'
              : undefined,
      }}
    >
      <span
        className="rounded-full"
        style={{ width: size * 0.42, height: size * 0.42, background: inner }}
      />
    </span>
  )
}

/** Top-right Style button: popup with the 3 styles; hover/focus tooltip on desktop. */
export function StyleButton() {
  const current = useStyle()
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btn.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (k: StyleKey) => {
    setOpen(false)
    btn.current?.focus()
    const r = btn.current?.getBoundingClientRect()
    switchStyle(k, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined)
  }

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    items[next]?.focus()
  }

  const label = STYLES[current].label
  return (
    <div className="group relative">
      <button
        ref={btn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="style-menu"
        aria-label={`Style: ${label}. Change style`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-1.5 rounded-full border border-ln bg-sf pr-2.5 pl-2 text-mu transition-colors hoverable:hover:text-tx classic:rounded-chip"
      >
        <Swatch k={current} />
        <ChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {!open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute top-full right-0 z-50 mt-2 hidden rounded-inner border border-ln bg-sf2 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-tx opacity-0 shadow-lg transition-opacity group-has-[:focus-visible]:block group-has-[:focus-visible]:opacity-100 hoverable:block hoverable:group-hover:opacity-100"
        >
          Style: {label}
        </span>
      )}

      {open && (
        <div
          ref={menu}
          id="style-menu"
          role="menu"
          aria-label="Choose a style"
          onKeyDown={onMenuKey}
          className="absolute top-full right-0 z-50 mt-2 w-[min(280px,calc(100vw-32px))] rounded-card border border-ln bg-sf p-1.5 shadow-2xl"
        >
          {STYLE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              role="menuitemradio"
              aria-checked={k === current}
              onClick={() => pick(k)}
              className="flex min-h-14 w-full items-center gap-3 rounded-inner px-2.5 py-2 text-left outline-offset-[-2px] hoverable:hover:bg-sf2 aria-checked:bg-sf2"
            >
              <Swatch k={k} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-tx">
                  {STYLES[k].label}
                  {k === 'floodlights' && (
                    <span className="ml-1.5 text-xs font-normal text-mu">default</span>
                  )}
                </span>
                <span className="block truncate text-xs text-mu">{STYLES[k].desc}</span>
              </span>
              {k === current && <CheckIcon className="text-aci" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
