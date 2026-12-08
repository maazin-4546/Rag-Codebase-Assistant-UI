import { useState } from 'react'
import { FolderGit2, Link2 } from 'lucide-react'

function ConnectRepository({ onConnect }) {
  const [repoUrl, setRepoUrl] = useState('')
  const [branch, setBranch] = useState('main')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!repoUrl.trim()) return
    onConnect?.({ repoUrl: repoUrl.trim(), branch: branch.trim() || 'main' })
    setRepoUrl('')
    setBranch('main')
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-lg bg-slate-900 p-2 text-white">
          <FolderGit2 className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Connect repository</h2>
          <p className="text-xs text-slate-500">
            Paste a GitHub URL or complete OAuth via the backend later.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-[1fr_140px_auto]">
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
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 md:w-auto"
          >
            Connect
          </button>
        </div>
      </form>
    </div>
  )
}

export default ConnectRepository
