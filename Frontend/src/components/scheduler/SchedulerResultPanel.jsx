import { motion } from 'framer-motion'
import { CheckCircle2, CircleAlert, Loader2 } from 'lucide-react'

function LoadingState() {
  return (
    <div className="rounded-[28px] border border-dashed border-brand-200 bg-white px-6 py-16 text-center shadow-card">
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-600" />
      <p className="mt-4 text-sm font-medium text-brand-700">Generating AI Schedule...</p>
      <p className="mt-2 text-sm text-muted">Please wait while the CSP engine evaluates constraints and builds a conflict-free schedule.</p>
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
      <CircleAlert className="mx-auto h-8 w-8 text-rose-600" />
      <p className="mt-3 font-medium">Scheduling failed</p>
      <p className="mt-2 text-sm leading-6">{error}</p>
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
  const validations = [
    { label: 'Surgeon Available', value: 'Passed' },
    { label: 'Room Available', value: 'Passed' },
    { label: 'Equipment Available', value: `${schedule.equipment.length} items assigned` },
    { label: 'No Time Conflict', value: 'Passed' },
    { label: 'Working Hours Valid', value: 'Passed' },
    { label: 'Emergency Priority Applied', value: schedule.surgery.priority || 'Normal' },
    { label: 'Specialization Matched', value: schedule.surgeon.specialization },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-4 rounded-[28px] border border-brand-100 bg-white p-5 shadow-card sm:p-6"
    >
      <div className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{message}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DetailCard title="Assigned Surgeon">{schedule.surgeon.name}</DetailCard>
        <DetailCard title="Assigned Operating Room">{schedule.room.roomNumber}</DetailCard>
        <DetailCard title="Assigned Equipment">{schedule.equipment.join(', ')}</DetailCard>
        <DetailCard title="Scheduled Time">{schedule.timeSlot.start} - {schedule.timeSlot.end}</DetailCard>
        <DetailCard title="Duration">{schedule.surgery.durationMinutes} minutes</DetailCard>
        <DetailCard title="Priority">{schedule.surgery.priority}</DetailCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-ink">AI Summary</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            The backend CSP engine generated a conflict-free allocation using dynamic domains, graph-based constraint propagation, and the selected algorithm.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink">
            {schedule.notes.map((note) => (
              <li key={note} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-ink">Constraint Validation</h3>
          <div className="mt-3 space-y-3">
            {validations.map((validation) => (
              <div key={validation.label} className="flex items-center justify-between gap-4 rounded-xl bg-white px-3 py-2 text-sm">
                <span className="text-muted">{validation.label}</span>
                <span className="font-medium text-ink">{validation.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 shadow-[0_8px_18px_rgba(15,23,42,0.04)]">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">{label}</p>
      <p className="mt-2 text-lg font-semibold text-ink">{value}</p>
    </div>
  )
}

function StatisticsState({ statistics }) {
  const metrics = [
    ['Algorithm Used', statistics.algorithmUsed],
    ['Execution Time', `${statistics.executionTime} ms`],
    ['Nodes Explored', statistics.nodesExplored],
    ['Assignments Attempted', statistics.assignmentsAttempted],
    ['Backtracks', statistics.backtracks],
    ['Satisfied Constraints', statistics.satisfiedConstraints],
    ['Constraint Violations', statistics.violatedConstraints],
    ['Operating Room Utilization', `${statistics.operatingRoomUtilization}%`],
    ['Surgeon Utilization', `${statistics.surgeonUtilization}%`],
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {metrics.map(([label, value]) => (
        <MetricCard key={label} label={label} value={value} />
      ))}
    </div>
  )
}

function SchedulerResultPanel({ submission, loadingMetadata }) {
  if (submission.status === 'loading') {
    return <LoadingState />
  }

  if (loadingMetadata) {
    return <LoadingState />
  }

  if (submission.status === 'error' && submission.error && !submission.schedule) {
    return <ErrorState error={submission.error} />
  }

  if (submission.status === 'success' && submission.schedule) {
    return (
      <div className="space-y-6">
        <SuccessState schedule={submission.schedule} message={submission.successMessage} />
        {submission.statistics ? <StatisticsState statistics={submission.statistics} /> : null}
      </div>
    )
  }

  return <EmptyState />
}

export default SchedulerResultPanel
