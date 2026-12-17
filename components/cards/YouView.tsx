'use client'

import { STYLES, STYLE_KEYS } from '@/lib/styles'
import { TEAMS, teamVars } from '@/lib/teams'
import { switchStyle, useStyle } from '@/hooks/useStyle'
import { toggleIn, updatePrefs, usePrefs, type AlertKey } from '@/hooks/usePrefs'
import { Swatch } from '@/components/shell/StyleButton'
import { CheckIcon } from '@/components/ui/Icons'
import { Toggle } from '@/components/ui/Toggle'

const ALERTS: { k: AlertKey; label: string; hint: string }[] = [
  { k: 'wickets', label: 'Wickets', hint: 'Every wicket in matches you follow' },
  { k: 'milestones', label: '50s and 100s', hint: 'Batting milestones' },
  { k: 'start', label: 'Match start', hint: 'When the first ball is bowled' },
  { k: 'results', label: 'Results', hint: 'When a match finishes' },
  { k: 'close', label: 'Close finishes', hint: 'When a chase gets tight' },
]

export function YouView() {
  const style = useStyle()
  const prefs = usePrefs()
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
      <section className="card p-4 md:col-span-2">
        <h2 className="sec-title mb-3">Style</h2>
        <div role="radiogroup" aria-label="Style" className="grid gap-3 sm:grid-cols-3">
          {STYLE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={style === k}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                switchStyle(k, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
              }}
              className="flex min-h-16 items-center gap-3 rounded-inner border border-ln bg-sf2 p-3 text-left transition-colors aria-checked:border-aci"
            >
              <Swatch k={k} size={34} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{STYLES[k].label}</span>
                <span className="block text-xs text-mu">{STYLES[k].desc}</span>
              </span>
              {style === k && <CheckIcon className="flex-none text-aci" />}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-4">
        <h2 className="sec-title mb-1">Teams you follow</h2>
        <p className="mb-3 text-xs text-mu">Their matches show first, and alerts cover them.</p>
        <div className="flex flex-wrap gap-2">
          {Object.values(TEAMS).map((t) => {
            const on = prefs.follows.includes(t.code)
            return (
              <button
                key={t.code}
                type="button"
                aria-pressed={on}
                onClick={() => updatePrefs((p) => ({ ...p, follows: toggleIn(p.follows, t.code) }))}
                className="chip tap follow-chip"
                style={teamVars(t.code)}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{
                    background: t.jersey,
                    boxShadow: 'inset 0 0 0 1px rgb(128 128 128 / .4)',
                  }}
                />
                {t.name}
              </button>
            )
          })}
        </div>
      </section>

      <section className="card px-4 pt-4 pb-2">
        <h2 className="sec-title">Alerts</h2>
        <p className="text-xs text-mu">Saved now; delivered once push alerts arrive.</p>
        <div className="divide-y divide-ln">
          {ALERTS.map((a) => (
            <Toggle
              key={a.k}
              label={a.label}
              hint={a.hint}
              checked={prefs.alerts[a.k]}
              onChange={(v) => updatePrefs((p) => ({ ...p, alerts: { ...p.alerts, [a.k]: v } }))}
            />
          ))}
        </div>
      </section>

      <section className="card px-4 py-2 md:col-span-2">
        <Toggle
          label="Spoiler mode"
          hint="Hide results until you tap to reveal them"
          checked={prefs.spoiler}
          onChange={(v) => updatePrefs((p) => ({ ...p, spoiler: v }))}
        />
      </section>

      <p className="py-4 text-center text-sm text-mu md:col-span-2">
        No ads. No trackers. Ever. Your choices stay on this device.
      </p>
    </div>
  )
}
