function LoadingState() {
  return (
    <div className="rounded-[28px] border border-dashed border-brand-200 bg-white px-6 py-16 text-center shadow-card">
      <div className="mx-auto mb-5 h-14 w-14 animate-pulse rounded-full bg-brand-100" />
      <div className="mx-auto h-4 w-44 rounded-full bg-slate-100" />
      <div className="mx-auto mt-3 h-3 w-72 rounded-full bg-slate-100" />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-card">
      <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <span className="text-3xl">🧠</span>
      </div>
      <h3 className="text-lg font-medium text-ink">No Schedule Generated</h3>
      <p className="mt-2 text-sm text-muted">Fill in the surgical requirements above to run the optimizer.</p>
    </div>
  )
}

function ErrorState({ error }) {
  return (
    <div className="rounded-[28px] border border-rose-200 bg-rose-50 px-6 py-10 text-center text-sm text-rose-700 shadow-card">
      {error}
    </div>
  )
}

function DetailCard({ title, children }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-700">{title}</p>
      <div className="mt-2 text-sm text-ink">{children}</div>
    </div>
  )
}

function SuccessState({ schedule, message }) {
  return (
    <div className="space-y-4 rounded-[28px] border border-brand-100 bg-white p-5 shadow-card sm:p-6">
      <div className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{message}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DetailCard title="Schedule ID">{schedule.scheduleId}</DetailCard>
        <DetailCard title="Allocation">{schedule.allocation}</DetailCard>
        <DetailCard title="Surgeon">{schedule.surgeonName}</DetailCard>
        <DetailCard title="Room">{schedule.roomName}</DetailCard>
        <DetailCard title="Assistant Surgeon">{schedule.assistantSurgeon}</DetailCard>
        <DetailCard title="Duration">{schedule.estimatedDuration} minutes</DetailCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-ink">AI Summary</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{schedule.aiSummary}</p>
          <ul className="mt-4 space-y-2 text-sm text-ink">
            {schedule.notes.map((note) => (
              <li key={note} className="flex gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-brand-600" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-ink">Constraint Validation</h3>
          <div className="mt-3 space-y-3">
            {schedule.validations.map((validation) => (
              <div key={validation.label} className="flex items-center justify-between gap-4 rounded-xl bg-white px-3 py-2 text-sm">
                <span className="text-muted">{validation.label}</span>
                <span className="font-medium text-ink">{validation.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SchedulerResultPanel({ submission }) {
  if (submission.status === 'loading') {
    return <LoadingState />
  }

  if (submission.status === 'error' && submission.error && !submission.schedule) {
    return submission.error ? <ErrorState error={submission.error} /> : <EmptyState />
  }

  if (submission.status === 'success' && submission.schedule) {
    return <SuccessState schedule={submission.schedule} message={submission.successMessage} />
  }

  return <EmptyState />
}

export default SchedulerResultPanel
