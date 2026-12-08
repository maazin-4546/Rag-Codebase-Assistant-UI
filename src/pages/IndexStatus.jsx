import { RefreshCw } from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import { indexJobs } from '../data/mockData'

function IndexStatus() {
  return (
    <div className="space-y-4">
      {indexJobs.map((job) => (
        <article
          key={job.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-slate-900">{job.repository}</h3>
              <p className="mt-1 text-sm text-slate-500">
                Last indexed {job.lastIndexed}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={job.status} />
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Indexed files</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {job.indexedFiles.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total chunks</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {job.totalChunks.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Overall status</p>
              <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
                {job.status.replaceAll('_', ' ')}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
              <span>Indexing progress</span>
              <span>{job.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  job.status === 'failed' ? 'bg-red-500' : 'bg-brand-600'
                }`}
                style={{ width: `${job.progress}%` }}
              />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export default IndexStatus
