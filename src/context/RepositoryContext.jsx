import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { repositoryService } from '../services/repositoryService'

const RepositoryContext = createContext(null)

const SELECTED_KEY = 'rag.selectedRepositoryId'

export function RepositoryProvider({ children }) {
  const [repositories, setRepositories] = useState([])
  const [totalRepositories, setTotalRepositories] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRepositoryId, setSelectedRepositoryIdState] = useState(() => {
    try {
      return localStorage.getItem(SELECTED_KEY) || ''
    } catch {
      return ''
    }
  })

  const refreshRepositories = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await repositoryService.list()
      setRepositories(data.repositories)
      setTotalRepositories(data.totalRepositories)
      return data.repositories
    } catch (err) {
      setError(err.message || 'Failed to load repositories')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshRepositories().catch(() => {
      /* error already stored */
    })
  }, [refreshRepositories])

  const setSelectedRepositoryId = useCallback((id) => {
    setSelectedRepositoryIdState(id || '')
    try {
      if (id) localStorage.setItem(SELECTED_KEY, id)
      else localStorage.removeItem(SELECTED_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  // Keep selection valid when list changes
  useEffect(() => {
    if (!repositories.length) return
    if (
      selectedRepositoryId &&
      !repositories.some((r) => r.id === selectedRepositoryId)
    ) {
      const indexed = repositories.find((r) => r.status === 'INDEXED')
      setSelectedRepositoryId(indexed?.id || repositories[0].id)
    }
  }, [repositories, selectedRepositoryId, setSelectedRepositoryId])

  const selectedRepository = useMemo(
    () => repositories.find((r) => r.id === selectedRepositoryId) || null,
    [repositories, selectedRepositoryId],
  )

  const indexedRepositories = useMemo(
    () => repositories.filter((r) => r.status === 'INDEXED'),
    [repositories],
  )

  const value = useMemo(
    () => ({
      repositories,
      indexedRepositories,
      totalRepositories,
      loading,
      error,
      selectedRepositoryId,
      selectedRepository,
      setSelectedRepositoryId,
      refreshRepositories,
    }),
    [
      repositories,
      indexedRepositories,
      totalRepositories,
      loading,
      error,
      selectedRepositoryId,
      selectedRepository,
      setSelectedRepositoryId,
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
  const ctx = useContext(RepositoryContext)
  if (!ctx) {
    throw new Error('useRepositories must be used within RepositoryProvider')
  }
  return ctx
}

export default RepositoryContext
