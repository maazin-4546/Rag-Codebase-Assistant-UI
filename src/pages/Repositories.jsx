import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConnectRepository from '../components/repositories/ConnectRepository'
import RepositoryList from '../components/repositories/RepositoryList'
import { useRepositories } from '../context/RepositoryContext'
import { repositoryService } from '../services/repositoryService'
import { indexingService } from '../services/indexingService'
import { mapRepository } from '../utils/repository'

function Repositories() {
  const navigate = useNavigate()
  const {
    repositories,
    loading,
    error: listError,
    refreshRepositories,
    setSelectedRepositoryId,
  } = useRepositories()

  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState(null)
  const [indexingId, setIndexingId] = useState(null)
  const [actionMessage, setActionMessage] = useState(null)

  const handleConnect = async ({ repoUrl, branch }) => {
    setConnecting(true)
    setConnectError(null)
    setActionMessage(null)
    try {
      const cloned = await repositoryService.onboard({
        repositoryUrl: repoUrl,
        defaultBranch: branch,
      })
      const mapped = mapRepository(cloned)
      setSelectedRepositoryId(mapped.id)
      await refreshRepositories()
      setActionMessage(
        `${mapped.name} cloned successfully (status: ${mapped.status}). Start indexing when ready.`,
      )
      return true
    } catch (err) {
      setConnectError(err.message || 'Failed to add repository')
      return false
    } finally {
      setConnecting(false)
    }
  }

  const handleStartIndex = async (repository) => {
    setIndexingId(repository.id)
    setActionMessage(null)
    try {
      await indexingService.start(repository.id)
      setActionMessage(`Indexing started for ${repository.name}.`)
      await refreshRepositories()
      navigate(`/index-status?repo=${repository.id}`)
    } catch (err) {
      setActionMessage(err.message || 'Failed to start indexing')
    } finally {
      setIndexingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <ConnectRepository
        onConnect={handleConnect}
        loading={connecting}
        error={connectError}
      />

      {actionMessage ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {actionMessage}
        </p>
      ) : null}

      {listError && !loading ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {listError}
        </p>
      ) : null}

      <RepositoryList
        repositories={repositories}
        loading={loading}
        onStartIndex={handleStartIndex}
        indexingId={indexingId}
      />
    </div>
  )
}

export default Repositories
