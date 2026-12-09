import { Link } from 'react-router-dom'
import { Activity, GitBranch, MessageSquareText, Search } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import { formatTimestamp } from '../../utils/repository'

function RepositoryCard({ repository, onSelect, onIndex, indexing = false }) {
  const {
    id,
    name,
    description,
    status,
    defaultBranch,
    lastIndexedAt,
    indexedFiles,
  } = repository

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect?.(id)}
          className="min-w-0 text-left"
        >
          <h3 className="truncate font-semibold text-slate-900">{name}</h3>
          {description ? (
            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{description}</p>
          ) : null}
        </button>
        <StatusBadge status={status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <GitBranch className="h-3.5 w-3.5" />
          {defaultBranch}
        </span>
        {indexedFiles != null ? (
          <span>{Number(indexedFiles).toLocaleString()} files</span>
        ) : null}
        <span>Indexed {formatTimestamp(lastIndexedAt)}</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => onIndex?.(repository)}
          disabled={indexing}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Activity className="h-4 w-4" />
          {indexing ? 'Indexing...' : 'Index'}
        </button>
        <Link
          to={`/search?repo=${id}`}
          onClick={() => onSelect?.(id)}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          <Search className="h-4 w-4" />
          Search
        </Link>
        <Link
          to={`/chat?repo=${id}`}
          onClick={() => onSelect?.(id)}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
        >
          <MessageSquareText className="h-4 w-4" />
          Ask
        </Link>
      </div>
    </article>
  )
}

export default RepositoryCard
