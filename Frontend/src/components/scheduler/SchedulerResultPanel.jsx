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
      <p className="mt-2 text-sm text-muted">Add surgeries to the list above, then click Generate AI Schedule to run the optimizer.</p>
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

// Renders one scheduled surgery card
function ScheduleCard({ schedule, index }) {
  const validations = [
  {
    label: 'Surgeon Available',
    value: schedule.validation?.surgeonAvailable ? 'Passed' : 'Failed',
  },
  {
    label: 'Room Available',
    value: schedule.validation?.roomAvailable ? 'Passed' : 'Failed',
  },
  {
    label: 'Equipment Available',
    value: schedule.validation?.equipmentAvailable
      ? 'Passed'
      : 'Failed',
  },
  {
    label: 'No Time Conflict',
    value: schedule.validation?.timeConflict
      ? 'Conflict'
      : 'Passed',
  },
  {
    label: 'Working Hours',
    value: schedule.validation?.workingHours
      ? 'Passed'
      : 'Failed',
  },
  {
    label: 'Priority',
    value: schedule.surgery?.priority,
  },
  {
    label: 'Schedule Score',
    value: `${schedule.score ?? 0}`,
  },
]

  return (
    <div className="space-y-4 rounded-[28px] border border-brand-100 bg-white p-5 shadow-card sm:p-6">
      {/* Header badge */}
      <div className="flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-2">
        <span className="text-sm font-medium text-brand-700">
          Surgery {index + 1} — {schedule.patient?.name || 'Unknown'}
        </span>
        <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
          {schedule.surgery?.priority || 'Routine'}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DetailCard title="Assigned Surgeon">{schedule.surgeon?.name || '—'}</DetailCard>
        <DetailCard title="Assigned Operating Room">{schedule.room?.roomNumber || '—'}</DetailCard>
        <DetailCard title="Assigned Equipment">{(schedule.equipment || []).join(', ') || '—'}</DetailCard>
        <DetailCard title="Scheduled Time">
          {schedule.timeSlot?.start} – {schedule.timeSlot?.end}
        </DetailCard>
        <DetailCard title="Duration">{schedule.surgery?.durationMinutes} minutes</DetailCard>
        <DetailCard title="Surgery Type">{schedule.surgery?.type || '—'}</DetailCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-ink">AI Summary</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            The CSP engine generated a conflict-free allocation using dynamic domains, graph-based constraint propagation, and the selected algorithm.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink">
            {(schedule.notes || []).map((note) => (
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
            {validations.map((v) => (
              <div key={v.label} className="flex items-center justify-between gap-4 rounded-xl bg-white px-3 py-2 text-sm">
                <span className="text-muted">{v.label}</span>
                <span className="font-medium text-ink">{v.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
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
  ['Successful Assignments', statistics.successfulAssignments],
  ['Failed Assignments', statistics.failedAssignments],
  ['Backtracks', statistics.backtracks],
  ['Constraint Checks', statistics.constraintChecks],
  ['Satisfied Constraints', statistics.satisfiedConstraints],
  ['Constraint Violations', statistics.violatedConstraints],
  ['Operating Room Utilization', `${statistics.operatingRoomUtilization}%`],
  ['Surgeon Utilization', `${statistics.surgeonUtilization}%`],
  ['Schedule Success Rate', `${statistics.scheduleSuccessRate}%`],
]

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {metrics.map(([label, value]) => (
        <MetricCard key={label} label={label} value={value} />
      ))}
    </div>
  )
}

function UnscheduledPanel({ unschedulable }) {
  if (!unschedulable?.length) return null

  return (
    <div className="rounded-[28px] border border-amber-200 bg-amber-50 p-6">
      <h3 className="text-lg font-semibold text-amber-800">
        Surgeries That Could Not Be Scheduled
      </h3>

      <div className="mt-4 space-y-3">
        {unschedulable.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-amber-200 bg-white p-4"
          >
            <p className="font-medium text-ink">
              {item.patient}
            </p>

            <p className="mt-1 text-sm text-muted">
              {item.surgery}
            </p>

            <p className="mt-2 text-sm text-amber-700">
              {item.reason}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function SuccessPanel({ schedules, message, statistics, unschedulable }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Banner */}
      <div className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
        {message} — {schedules.length} {schedules.length === 1 ? 'surgery' : 'surgeries'} scheduled successfully.
      </div>

      {/* One card per surgery */}
      {schedules.map((s, i) => (
        <ScheduleCard key={s.id || i} schedule={s} index={i} />
      ))}

      {/* Statistics */}
      <UnscheduledPanel
  unschedulable={unschedulable}
/>

{statistics ? (
  <StatisticsState
    statistics={statistics}
  />
) : null}
    </motion.div>
  )
}

function SchedulerResultPanel({ submission, loadingMetadata }) {
  if (submission.status === 'loading') return <LoadingState />
  if (loadingMetadata) return <LoadingState />

  if (submission.status === 'error' && submission.error && !submission.schedules) {
    return <ErrorState error={submission.error} />
  }

  if (submission.status === 'success' && submission.schedules && submission.schedules.length > 0) {
    return (
      <SuccessPanel
  schedules={submission.schedules}
  message={submission.successMessage}
  statistics={submission.statistics}
  unschedulable={submission.unschedulable}
/>
    )
  }

  return <EmptyState />
}

export default SchedulerResultPanel
