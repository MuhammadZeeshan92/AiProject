function TextField({ label, id, className = '', ...props }) {
  return (
    <label className={`block ${className}`} htmlFor={id}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/80">
        {label}
      </span>
      <input
        id={id}
        className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        {...props}
      />
    </label>
  )
}

export default TextField
