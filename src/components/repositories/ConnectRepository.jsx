import { useState } from 'react'
import { FolderGit2, Link2, Loader2 } from 'lucide-react'

function ConnectRepository({ onConnect, loading = false, error = null }) {
  const [repoUrl, setRepoUrl] = useState('')
  const [branch, setBranch] = useState('main')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!repoUrl.trim() || loading) return
    const result = await onConnect?.({
      repoUrl: repoUrl.trim(),
      branch: branch.trim() || 'main',
    })
    if (result !== false) {
      setRepoUrl('')
      setBranch('main')
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-lg bg-slate-900 p-2 text-white">
          <FolderGit2 className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Add repository</h2>
          <p className="text-xs text-slate-500">
            Paste a public GitHub HTTPS URL. The repo will be registered and cloned.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-3 md:grid-cols-[1fr_140px_auto]"
      >
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">
            Repository URL
          </span>
          <div className="relative">
            <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-50"
              required
              disabled={loading}
            />
          </div>
        </label>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">Branch</span>
          <input
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-50"
            disabled={loading}
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || !repoUrl.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Cloning…
              </>
            ) : (
              'Add & clone'
            )}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default ConnectRepository
