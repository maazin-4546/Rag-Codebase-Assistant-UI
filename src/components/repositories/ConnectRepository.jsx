import { useState } from 'react'
import { FolderGit2, GitBranch, Link2 } from 'lucide-react'
import githubService from '../../services/githubService'

function ConnectRepository({ onConnect, connecting = false, error = '' }) {
  const [repoUrl, setRepoUrl] = useState('')
  const [branch, setBranch] = useState('main')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!repoUrl.trim() || connecting) return

    const ok = await onConnect?.({
      repoUrl: repoUrl.trim(),
      branch: branch.trim() || 'main',
    })

    if (ok !== false) {
      setRepoUrl('')
      setBranch('main')
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-slate-900 p-2 text-white">
            <FolderGit2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Connect repository</h2>
            <p className="text-xs text-slate-500">
              Register a GitHub URL, then index it before search and ask.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => githubService.connect()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <GitBranch className="h-4 w-4" />
          Connect GitHub App
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-3 md:grid-cols-[1fr_140px_auto]"
      >
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Repository URL</span>
          <div className="relative">
            <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              required
              disabled={connecting}
            />
          </div>
        </label>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Branch</span>
          <input
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            disabled={connecting}
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={connecting || !repoUrl.trim()}
            className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
          >
            {connecting ? 'Registering...' : 'Register'}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default ConnectRepository
