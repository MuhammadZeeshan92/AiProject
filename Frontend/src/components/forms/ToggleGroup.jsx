function ToggleGroup({ label, options, value, onChange }) {
  return (
    <div>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/80">
        {label}
      </span>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const active = value === option.value

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-[0_0_0_1px_rgba(53,92,229,0.08)]'
                  : 'border-border bg-white text-muted hover:border-brand-200 hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default ToggleGroup
