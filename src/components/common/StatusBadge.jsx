const STATUS_MAP = {
  // Repository statuses (API)
  PENDING_CLONE: {
    label: 'Pending clone',
    className: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  },
  READY: {
    label: 'Ready',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  },
  INDEXING: {
    label: 'Indexing',
    className: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  },
  INDEXED: {
    label: 'Up to date',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  FAILED: {
    label: 'Failed',
    className: 'bg-red-50 text-red-700 ring-red-600/20',
  },
  // Index job statuses
  not_started: {
    label: 'Not started',
    className: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  },
  queued: {
    label: 'Queued',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  running: {
    label: 'Running',
    className: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  failed: {
    label: 'Failed',
    className: 'bg-red-50 text-red-700 ring-red-600/20',
  },
  // Legacy mock aliases
  up_to_date: {
    label: 'Up to date',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  indexing: {
    label: 'Indexing',
    className: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  },
  pending: {
    label: 'Pending',
    className: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  },
  behind: {
    label: 'Behind',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  connected: {
    label: 'Connected',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  },
}

function StatusBadge({ status = 'pending', label }) {
  const config = STATUS_MAP[status] || {
    label: String(status).replaceAll('_', ' '),
    className: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label || config.label}
    </span>
  )
}

export default StatusBadge
