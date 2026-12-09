import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { env } from '../config/env'
import { healthService } from '../services/healthService'

function Settings() {
  const [health, setHealth] = useState(null)
  const [healthError, setHealthError] = useState(null)
  const [checking, setChecking] = useState(false)

  const checkHealth = async () => {
    setChecking(true)
    setHealth(null)
    setHealthError(null)
    try {
      const data = await healthService.check()
      setHealth(data)
    } catch (err) {
      setHealthError(err.message || 'Health check failed')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">API configuration</h2>
        <p className="mt-1 text-sm text-slate-500">
          The frontend reads the backend host from{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env</code>
          . Requests go to <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/api/v1</code>.
          Restart the Vite dev server after changing it.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              VITE_API_BASE_URL (host)
            </label>
            <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800">
              {env.apiHost}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Effective API root
            </label>
            <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800">
              {env.apiBaseUrl}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Edit <code className="font-mono text-xs">.env</code> in the project root.
            Example: <code className="font-mono text-xs">http://127.0.0.1:8000</code>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">API health</h2>
            <p className="mt-1 text-sm text-slate-500">
              Calls <code className="rounded bg-slate-100 px-1 text-xs">GET /api/v1/health</code>
            </p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={checking}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Check connection
          </button>
        </div>

        {health ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <p className="font-medium capitalize">{health.status}</p>
            <p className="mt-1">{health.message}</p>
          </div>
        ) : null}

        {healthError ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {healthError}
          </p>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Workspace preferences</h2>
        <div className="mt-4 space-y-3">
          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-800">Repository isolation</p>
              <p className="text-xs text-slate-500">
                Scope search and chat to a selected repository by default
              </p>
            </div>
            <input type="checkbox" defaultChecked className="h-4 w-4 accent-brand-600" />
          </label>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-800">Show source citations</p>
              <p className="text-xs text-slate-500">
                Always display file citations under assistant answers
              </p>
            </div>
            <input type="checkbox" defaultChecked className="h-4 w-4 accent-brand-600" />
          </label>
        </div>
      </section>
    </div>
  )
}

export default Settings
