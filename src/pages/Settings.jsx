import { env } from '../config/env'

function Settings() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">API configuration</h2>
        <p className="mt-1 text-sm text-slate-500">
          The frontend reads the backend base URL from{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env</code>.
          Restart the Vite dev server after changing it.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              VITE_API_BASE_URL
            </label>
            <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-800">
              {env.apiBaseUrl}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Expected value includes the API prefix, for example{' '}
            <code className="font-mono text-xs">http://localhost:8000/api/v1</code>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Integration workflow</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-600">
          <li>Register a repository URL (or onboard via GitHub App).</li>
          <li>Start indexing and wait until status is completed.</li>
          <li>Search code with a selected repository_id.</li>
          <li>Ask questions via the Chat page with the same repository scope.</li>
        </ol>
      </section>
    </div>
  )
}

export default Settings
