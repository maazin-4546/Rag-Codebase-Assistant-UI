import { Link } from 'react-router-dom'
import {
  CalendarClock,
  FolderGit2,
  MessageSquareText,
  Search,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useRepositories } from '../context/RepositoryContext'
import { canSearchOrAsk } from '../utils/repository'

function Dashboard() {
  const { repositories, totalRepositories, loading, error } = useRepositories()

  const indexedCount = repositories.filter((r) => r.status === 'INDEXED').length
  const indexingCount = repositories.filter(
    (r) => r.status === 'INDEXING',
  ).length
  const latestIndexed = repositories
    .filter((r) => r.lastIndexedAt)
    .sort(
      (a, b) =>
        new Date(b.lastIndexedAt).getTime() - new Date(a.lastIndexedAt).getTime(),
    )[0]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FolderGit2}
          label="Repositories"
          value={loading ? '…' : totalRepositories}
        />
        <StatCard
          icon={FolderGit2}
          label="Indexed"
          value={loading ? '…' : indexedCount}
        />
        <StatCard
          icon={CalendarClock}
          label="Last Indexed"
          value={latestIndexed?.lastIndexed || '—'}
        />
        <StatCard
          icon={Search}
          label="Indexing now"
          value={loading ? '…' : indexingCount}
        />
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Repository overview
            </h2>
            <p className="text-xs text-slate-500">
              Status and freshness across connected repos
            </p>
          </div>
          <Link
            to="/repositories"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            View all
          </Link>
        </div>

        {loading && !repositories.length ? (
          <div className="py-16">
            <LoadingSpinner label="Loading repositories..." />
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
                {repositories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No repositories yet.{' '}
                      <Link
                        to="/repositories"
                        className="font-medium text-brand-700 hover:underline"
                      >
                        Add one
                      </Link>
                    </td>
                  </tr>
                ) : (
                  repositories.map((repo) => {
                    const unlocked = canSearchOrAsk(repo.status)
                    return (
                      <tr key={repo.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">{repo.name}</p>
                          <p className="truncate text-xs text-slate-500">
                            {repo.repositoryUrl}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={repo.status} />
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          {repo.defaultBranch}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {repo.lastIndexed}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1">
                            {unlocked ? (
                              <>
                                <Link
                                  to={`/search?repo=${repo.id}`}
                                  className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                                >
                                  <Search className="h-3.5 w-3.5" />
                                  Search
                                </Link>
                                <Link
                                  to={`/chat?repo=${repo.id}`}
                                  className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
                                >
                                  <MessageSquareText className="h-3.5 w-3.5" />
                                  Chat
                                </Link>
                              </>
                            ) : (
                              <Link
                                to={`/index-status?repo=${repo.id}`}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                              >
                                Index status
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
