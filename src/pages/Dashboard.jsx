import { Link } from 'react-router-dom'
import {
  Boxes,
  CalendarClock,
  FileStack,
  FolderGit2,
  MessageSquareText,
  MoreHorizontal,
  Search,
} from 'lucide-react'
import StatCard from '../components/common/StatCard'
import StatusBadge from '../components/common/StatusBadge'
import { dashboardStats, repositories } from '../data/mockData'

function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FolderGit2}
          label="Repositories"
          value={dashboardStats.repositories}
        />
        <StatCard
          icon={FileStack}
          label="Indexed Files"
          value={dashboardStats.indexedFiles.toLocaleString()}
        />
        <StatCard
          icon={CalendarClock}
          label="Last Indexed"
          value={dashboardStats.lastIndexed}
        />
        <StatCard
          icon={Boxes}
          label="Total Chunks"
          value={dashboardStats.totalChunks.toLocaleString()}
          hint="Vector store"
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Repository overview</h2>
            <p className="text-xs text-slate-500">Status and freshness across connected repos</p>
          </div>
          <Link
            to="/repositories"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Repository</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Branch</th>
                <th className="px-5 py-3 font-medium">Last indexed</th>
                <th className="px-5 py-3 font-medium">Files</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {repositories.map((repo) => (
                <tr key={repo.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{repo.name}</p>
                    <p className="text-xs text-slate-500">{repo.language}</p>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={repo.status} />
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-600">
                    {repo.defaultBranch}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{repo.lastIndexed}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {repo.indexedFiles.toLocaleString()}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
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
                      <button
                        type="button"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
