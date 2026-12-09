import { useCallback, useEffect, useState } from 'react'
import ConnectRepository from '../components/repositories/ConnectRepository'
import RepositoryList from '../components/repositories/RepositoryList'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StatusBadge from '../components/common/StatusBadge'
import { useRepositories } from '../context/RepositoryContext'
import githubService from '../services/githubService'
import repositoryService from '../services/repositoryService'
import indexingService from '../services/indexingService'
import { getApiErrorMessage } from '../utils/apiError'
import { extractRepositories, normalizeGitHubRepository, } from '../utils/repository'

function Repositories() {
  const {
    repositories,
    loading,
    error: listError,
    refreshRepositories,
    setSelectedRepositoryId,
  } = useRepositories()

  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [indexingId, setIndexingId] = useState('')

  const [githubRepos, setGithubRepos] = useState([])
  const [githubLoading, setGithubLoading] = useState(false)
  const [githubError, setGithubError] = useState('')
  const [onboardingId, setOnboardingId] = useState('')

  const loadGitHubRepos = useCallback(async () => {
    setGithubLoading(true)
    setGithubError('')
    try {
      const payload = await githubService.listRepositories()
      setGithubRepos(
        extractRepositories(payload).map(normalizeGitHubRepository),
      )
    } catch (err) {
      setGithubRepos([])
      setGithubError(getApiErrorMessage(err))
    } finally {
      setGithubLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGitHubRepos()
  }, [loadGitHubRepos])

  const handleConnect = async ({ repoUrl, branch }) => {
    setConnecting(true)
    setConnectError('')
    setSuccessMessage('')
    try {
      const result = await repositoryService.register({
        repositoryUrl: repoUrl,
        defaultBranch: branch,
      })
      const repositoryId =
        result?.repository_id || result?.id || result?.repository?.repository_id

      await refreshRepositories()
      if (repositoryId) {
        setSelectedRepositoryId(String(repositoryId))
      }
      setSuccessMessage(
        result?.message ||
        'Repository registered. Start indexing from the card or Index Status page.',
      )
      return true
    } catch (err) {
      setConnectError(getApiErrorMessage(err))
      return false
    } finally {
      setConnecting(false)
    }
  }

  const handleOnboard = async (githubRepoId) => {
    setOnboardingId(String(githubRepoId))
    setGithubError('')
    setSuccessMessage('')
    try {
      const result = await githubService.onboardRepository(githubRepoId)
      const repositoryId = result?.repository_id
      await refreshRepositories()
      if (repositoryId) {
        setSelectedRepositoryId(String(repositoryId))
      }
      setSuccessMessage(
        result?.message || 'GitHub repository onboarded successfully.',
      )
      await loadGitHubRepos()
    } catch (err) {
      setGithubError(getApiErrorMessage(err))
    } finally {
      setOnboardingId('')
    }
  }

  const handleIndex = async (repository) => {
    const id = repository.id
    setIndexingId(id)
    setConnectError('')
    setSuccessMessage('')
    try {
      const result = await indexingService.start(id)
      setSuccessMessage(
        result?.message || `Indexing requested for ${repository.name}.`,
      )
      await refreshRepositories()
    } catch (err) {
      setConnectError(getApiErrorMessage(err))
    } finally {
      setIndexingId('')
    }
  }

  return (
    <div className="space-y-6">
      <ConnectRepository
        onConnect={handleConnect}
        connecting={connecting}
        error={connectError}
      />

      {successMessage ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMessage}
        </div>
      ) : null}

      {listError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {listError}
        </div>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Registered repositories
            </h2>
            <p className="text-xs text-slate-500">
              Index a repository before using Search or Ask.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refreshRepositories()}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>
        <RepositoryList
          repositories={repositories}
          loading={loading}
          indexingId={indexingId}
          onSelect={setSelectedRepositoryId}
          onIndex={handleIndex}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              GitHub App repositories
            </h2>
            <p className="text-xs text-slate-500">
              Discover repos from a connected GitHub App installation and onboard them.
            </p>
          </div>
          <button
            type="button"
            onClick={loadGitHubRepos}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Refresh GitHub list
          </button>
        </div>

        {githubLoading ? (
          <LoadingSpinner label="Loading GitHub repositories..." />
        ) : null}

        {githubError ? (
          <p className="text-sm text-amber-700">
            {githubError} Use Connect GitHub App if authorization is missing.
          </p>
        ) : null}

        {!githubLoading && !githubError && githubRepos.length === 0 ? (
          <p className="text-sm text-slate-500">
            No GitHub repositories available. Connect the GitHub App or register a URL
            above.
          </p>
        ) : null}

        {githubRepos.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {githubRepos.map((repo) => (
              <div
                key={repo.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{repo.name}</p>
                  <p className="text-xs text-slate-500">
                    {repo.defaultBranch}
                    {repo.isPrivate ? ' · private' : ' · public'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="available" />
                  <button
                    type="button"
                    disabled={onboardingId === repo.id}
                    onClick={() => handleOnboard(repo.github_repo_id)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {onboardingId === repo.id ? 'Cloning...' : 'Onboard'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}

export default Repositories
