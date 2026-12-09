import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import { useRepositories } from '../context/RepositoryContext'
import indexingService from '../services/indexingService'
import { getApiErrorMessage } from '../utils/apiError'
import {
  formatTimestamp,
  isIndexingActive,
  isIndexingTerminal,
} from '../utils/repository'

const POLL_MS = 4000

function IndexStatus() {
  const { repositories, loading, refreshRepositories, error: listError } =
    useRepositories()
  const [statusById, setStatusById] = useState({})
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const pollRef = useRef(null)

  const fetchStatus = useCallback(async (repositoryId) => {
    try {
      const data = await indexingService.getStatus(repositoryId)
      setStatusById((prev) => ({
        ...prev,
        [repositoryId]: {
          status: data?.status || prev[repositoryId]?.status || 'pending',
          message: data?.message || '',
        },
      }))
      return data
    } catch (err) {
      setStatusById((prev) => ({
        ...prev,
        [repositoryId]: {
          status: prev[repositoryId]?.status || 'failed',
          message: getApiErrorMessage(err),
        },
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

  const activeIds = useMemo(() => {
    return repositories
      .map((repo) => {
        const status = statusById[repo.id]?.status || repo.status
        return isIndexingActive(status) ? repo.id : null
      })
      .filter(Boolean)
      .sort()
      .join(',')
  }, [repositories, statusById])

  useEffect(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }

    const ids = activeIds ? activeIds.split(',') : []
    if (!ids.length) return undefined

    pollRef.current = setInterval(async () => {
      const results = await Promise.all(ids.map((id) => fetchStatus(id)))
      const stillActive = results.some((data) =>
        data ? isIndexingActive(data.status) : false,
      )
      if (!stillActive) {
        await refreshRepositories()
      }
    }, POLL_MS)

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [activeIds, fetchStatus, refreshRepositories])

  const handleStartIndex = async (repository) => {
    setBusyId(repository.id)
    setError('')
    try {
      const result = await indexingService.start(repository.id)
      setStatusById((prev) => ({
        ...prev,
        [repository.id]: {
          status: result?.status || 'running',
          message: result?.message || 'Indexing requested.',
        },
      }))
      await fetchStatus(repository.id)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusyId('')
    }
  }

  if (loading && repositories.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16">
        <LoadingSpinner label="Loading index status..." />
      </div>
    )
  }

  if (!repositories.length) {
    return (
      <EmptyState
        title="No repositories to index"
        description="Register a repository first, then start indexing here."
      />
    )
  }

  return (
    <div className="space-y-4">
      {(error || listError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || listError}
        </div>
      )}

      {repositories.map((repo) => {
        const live = statusById[repo.id]
        const status = live?.status || repo.status || 'pending'
        const message = live?.message
        const indexing = isIndexingActive(status) || busyId === repo.id
        const canRetry = isIndexingTerminal(status) || !isIndexingActive(status)

        return (
          <article
            key={repo.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900">{repo.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Last indexed {formatTimestamp(repo.lastIndexedAt)}
                </p>
                {repo.indexedCommitSha ? (
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    SHA {String(repo.indexedCommitSha).slice(0, 12)}
                  </p>
                ) : null}
                {message ? (
                  <p className="mt-2 text-sm text-slate-600">{message}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={status} />
                <button
                  type="button"
                  disabled={!canRetry || busyId === repo.id}
                  onClick={() => handleStartIndex(repo)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${indexing ? 'animate-spin' : ''}`}
                  />
                  {indexing ? 'Indexing...' : 'Start indexing'}
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Branch</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {repo.defaultBranch}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Repository ID</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-slate-900">
                  {repo.id}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Overall status</p>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
                  {String(status).replaceAll('_', ' ')}
                </p>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default IndexStatus
