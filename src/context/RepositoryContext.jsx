import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import repositoryService from '../services/repositoryService'
import {
  extractRepositories,
  normalizeRepository,
} from '../utils/repository'
import { getApiErrorMessage } from '../utils/apiError'

const STORAGE_KEY = 'rag.selectedRepositoryId'

const RepositoryContext = createContext(null)

export function RepositoryProvider({ children }) {
  const [repositories, setRepositories] = useState([])
  const [selectedRepositoryId, setSelectedRepositoryId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshRepositories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const payload = await repositoryService.list()
      const normalized = extractRepositories(payload).map(normalizeRepository)
      setRepositories(normalized)

      setSelectedRepositoryId((current) => {
        if (current && normalized.some((repo) => repo.id === current)) {
          return current
        }
        return normalized[0]?.id || ''
      })

      return normalized
    } catch (err) {
      setError(getApiErrorMessage(err))
      setRepositories([])
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshRepositories()
  }, [refreshRepositories])

  useEffect(() => {
    try {
      if (selectedRepositoryId) {
        localStorage.setItem(STORAGE_KEY, selectedRepositoryId)
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // ignore storage failures
    }
  }, [selectedRepositoryId])

  const selectedRepository = useMemo(
    () => repositories.find((repo) => repo.id === selectedRepositoryId) || null,
    [repositories, selectedRepositoryId],
  )

  const value = useMemo(
    () => ({
      repositories,
      selectedRepositoryId,
      selectedRepository,
      setSelectedRepositoryId,
      loading,
      error,
      refreshRepositories,
    }),
    [
      repositories,
      selectedRepositoryId,
      selectedRepository,
      loading,
      error,
      refreshRepositories,
    ],
  )

  return (
    <RepositoryContext.Provider value={value}>
      {children}
    </RepositoryContext.Provider>
  )
}

export function useRepositories() {
  const context = useContext(RepositoryContext)
  if (!context) {
    throw new Error('useRepositories must be used within RepositoryProvider')
  }
  return context
}

export default RepositoryContext
