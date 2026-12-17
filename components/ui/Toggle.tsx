'use client'

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-tx">{label}</span>
        {hint && <span className="block text-xs text-mu">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={`relative h-7 w-12 flex-none rounded-full border transition-colors ${checked ? 'border-ac bg-ac' : 'border-ln bg-sf2'}`}
      >
        <span
          className={`absolute top-0.5 size-[22px] rounded-full shadow transition-[left] duration-200 pulse:duration-300 pulse:ease-[cubic-bezier(.34,1.56,.64,1)] ${checked ? 'left-[22px] bg-act' : 'left-0.5 bg-mu'}`}
        />
      </span>
    </button>
  )
}
