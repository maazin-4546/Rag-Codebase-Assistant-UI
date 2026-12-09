import { Link } from 'react-router-dom'
import {
  CalendarClock,
  FolderGit2,
  MessageSquareText,
  Search,
  Activity,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import { useRepositories } from '../context/RepositoryContext'
import { formatTimestamp, isIndexingActive } from '../utils/repository'

function Dashboard() {
  const {
    repositories,
    loading,
    error,
    setSelectedRepositoryId,
  } = useRepositories()

  const indexingCount = repositories.filter((repo) =>
    isIndexingActive(repo.status),
  ).length
  const indexedCount = repositories.filter((repo) =>
    ['indexed', 'up_to_date', 'completed'].includes(
      String(repo.status || '').toLowerCase(),
    ),
  ).length

  const latestIndexed = repositories
    .map((repo) => repo.lastIndexedAt)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FolderGit2}
          label="Repositories"
          value={loading ? '—' : repositories.length}
        />
        <StatCard
          icon={Activity}
          label="Indexed"
          value={loading ? '—' : indexedCount}
        />
        <StatCard
          icon={CalendarClock}
          label="Last Indexed"
          value={loading ? '—' : formatTimestamp(latestIndexed)}
        />
        <StatCard
          icon={Activity}
          label="Indexing now"
          value={loading ? '—' : indexingCount}
        />
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Repository overview</h2>
            <p className="text-xs text-slate-500">
              Registered repositories ready for indexing, search, and ask
            </p>
          </div>
          <Link
            to="/repositories"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading repositories..." />
          </div>
        ) : repositories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No repositories yet"
              description="Register a GitHub repository URL to get started."
              action={
                <Link
                  to="/repositories"
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                >
                  Connect repository
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-medium">Repository</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Branch</th>
                  <th className="px-5 py-3 font-medium">Last indexed</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {repositories.map((repo) => (
                  <tr key={repo.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{repo.name}</p>
                      <p className="truncate font-mono text-xs text-slate-400">
                        {repo.id}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={repo.status} />
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-600">
                      {repo.defaultBranch}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatTimestamp(repo.lastIndexedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/index-status`}
                          onClick={() => setSelectedRepositoryId(repo.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          <Activity className="h-3.5 w-3.5" />
                          Index
                        </Link>
                        <Link
                          to={`/search?repo=${repo.id}`}
                          onClick={() => setSelectedRepositoryId(repo.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Search
                        </Link>
                        <Link
                          to={`/chat?repo=${repo.id}`}
                          onClick={() => setSelectedRepositoryId(repo.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                          Ask
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
