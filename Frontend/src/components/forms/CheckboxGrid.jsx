function CheckboxGrid({ label, items, value = [], onChange }) {
  const selectedItems = Array.isArray(value) ? value : []

  return (
    <div>
      <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/80">
        {label}
      </span>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const active = selectedItems.includes(item)

          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item)}
              className={`flex min-h-20 items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                active
                  ? 'border-brand-400 bg-brand-50 text-brand-700 shadow-[0_0_0_1px_rgba(53,92,229,0.08)]'
                  : 'border-border bg-white text-ink hover:border-brand-200'
              }`}
            >
              <span>{item}</span>
              <span className={`h-4 w-4 rounded-full border ${active ? 'border-brand-500 bg-brand-500' : 'border-slate-300'}`} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default CheckboxGrid
