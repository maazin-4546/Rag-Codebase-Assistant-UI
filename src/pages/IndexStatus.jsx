import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2, RefreshCw } from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import { useRepositories } from '../context/RepositoryContext'
import { indexingService } from '../services/indexingService'
import { formatIndexedAt } from '../utils/repository'
import { FolderGit2 } from 'lucide-react'

const ACTIVE_JOB = new Set(['queued', 'running'])

function progressPercent(job) {
  if (!job) return 0
  if (job.status === 'completed') return 100
  if (job.status === 'failed' || job.status === 'not_started') return 0
  const discovered = job.total_discovered_files || 0
  const safe = job.total_safe_files || 0
  if (discovered > 0) {
    return Math.min(95, Math.round((safe / discovered) * 100))
  }
  if (job.status === 'queued') return 5
  if (job.status === 'running') return 35
  return 0
}

function IndexStatus() {
  const [searchParams] = useSearchParams()
  const focusRepo = searchParams.get('repo')
  const { repositories, loading: reposLoading, refreshRepositories } =
    useRepositories()

  const [jobs, setJobs] = useState({})
  const [busyIds, setBusyIds] = useState({})
  const [errors, setErrors] = useState({})
  const abortRef = useRef(new Map())

  const fetchStatus = useCallback(async (repositoryId) => {
    try {
      const status = await indexingService.getStatus(repositoryId)
      setJobs((prev) => ({ ...prev, [repositoryId]: status }))
      setErrors((prev) => {
        const next = { ...prev }
        delete next[repositoryId]
        return next
      })
      return status
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [repositoryId]: err.message || 'Failed to load index status',
      }))
      return null
    }
  }, [])

  const refreshAllStatuses = useCallback(async () => {
    await Promise.all(repositories.map((repo) => fetchStatus(repo.id)))
  }, [repositories, fetchStatus])

  useEffect(() => {
    if (!repositories.length) return
    refreshAllStatuses()
  }, [repositories, refreshAllStatuses])

  // Poll active jobs
  useEffect(() => {
    const activeIds = Object.entries(jobs)
      .filter(([, job]) => ACTIVE_JOB.has(job?.status))
      .map(([id]) => id)

    if (!activeIds.length) return undefined

    const timer = setInterval(() => {
      activeIds.forEach((id) => {
        fetchStatus(id).then((status) => {
          if (status?.status === 'completed' || status?.status === 'failed') {
            refreshRepositories().catch(() => {})
          }
        })
      })
    }, 2500)

    return () => clearInterval(timer)
  }, [jobs, fetchStatus, refreshRepositories])

  useEffect(() => {
    return () => {
      abortRef.current.forEach((controller) => controller.abort())
      abortRef.current.clear()
    }
  }, [])

  const handleStartOrRetry = async (repositoryId) => {
    setBusyIds((prev) => ({ ...prev, [repositoryId]: true }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[repositoryId]
      return next
    })
    try {
      await indexingService.start(repositoryId)
      await fetchStatus(repositoryId)
      await refreshRepositories()
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [repositoryId]: err.message || 'Failed to start indexing',
      }))
    } finally {
      setBusyIds((prev) => {
        const next = { ...prev }
        delete next[repositoryId]
        return next
      })
    }
  }

  if (reposLoading && !repositories.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16">
        <LoadingSpinner label="Loading index status..." />
      </div>
    )
  }

  if (!repositories.length) {
    return (
      <EmptyState
        icon={FolderGit2}
        title="No repositories to index"
        description="Add a repository first, then start indexing from here."
      />
    )
  }

  const ordered = [...repositories].sort((a, b) => {
    if (a.id === focusRepo) return -1
    if (b.id === focusRepo) return 1
    return a.name.localeCompare(b.name)
  })

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            refreshRepositories().catch(() => {})
            refreshAllStatuses()
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh all
        </button>
      </div>

      {ordered.map((repo) => {
        const job = jobs[repo.id]
        const jobStatus = job?.status || 'not_started'
        const progress = progressPercent(job)
        const busy = Boolean(busyIds[repo.id])
        const isActive = ACTIVE_JOB.has(jobStatus)
        const errorText = errors[repo.id] || job?.error

        return (
          <article
            key={repo.id}
            className={`rounded-xl border bg-white p-5 shadow-sm ${
              focusRepo === repo.id ? 'border-brand-300' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900">{repo.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Repo status: {repo.status.replaceAll('_', ' ')} · Last indexed{' '}
                  {repo.lastIndexed}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={jobStatus} />
                <button
                  type="button"
                  disabled={busy || isActive}
                  onClick={() => handleStartOrRetry(repo.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy || isActive ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  {jobStatus === 'failed'
                    ? 'Retry'
                    : jobStatus === 'completed'
                      ? 'Re-index'
                      : isActive
                        ? 'Indexing…'
                        : 'Start indexing'}
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Discovered files</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {(job?.total_discovered_files ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Safe files</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {(job?.total_safe_files ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Chunks</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {(job?.total_chunks ?? 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Symbols</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {(job?.total_symbols ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Started</p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatIndexedAt(job?.started_at, '—')}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Completed</p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatIndexedAt(job?.completed_at, '—')}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                <span>Indexing progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    jobStatus === 'failed' ? 'bg-red-500' : 'bg-brand-600'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {errorText ? (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorText}
              </p>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}

export default IndexStatus
