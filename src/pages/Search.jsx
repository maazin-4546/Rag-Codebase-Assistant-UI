import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import RepositorySelector from '../components/common/RepositorySelector'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useRepositories } from '../context/RepositoryContext'
import searchService from '../services/searchService'
import { getApiErrorMessage } from '../utils/apiError'

function normalizeResults(payload, repositoryName) {
  const items = Array.isArray(payload?.results)
    ? payload.results
    : Array.isArray(payload)
      ? payload
      : []

  return items.map((item, index) => ({
    id: item.chunk_id || item.id || `${item.file_path || 'result'}-${index}`,
    filePath: item.file_path || item.filePath || 'unknown',
    startLine: item.start_line ?? item.startLine,
    endLine: item.end_line ?? item.endLine,
    content: item.content || item.snippet || '',
    score: item.score,
    repository: repositoryName,
  }))
}

function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    repositories,
    selectedRepositoryId,
    selectedRepository,
    setSelectedRepositoryId,
    loading: reposLoading,
  } = useRepositories()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const repoFromQuery = searchParams.get('repo')
    if (repoFromQuery && repoFromQuery !== selectedRepositoryId) {
      setSelectedRepositoryId(repoFromQuery)
    }
  }, [searchParams, selectedRepositoryId, setSelectedRepositoryId])

  const handleRepositoryChange = (id) => {
    setSelectedRepositoryId(id)
    if (id) {
      setSearchParams({ repo: id })
    } else {
      setSearchParams({})
    }
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return

    if (!selectedRepositoryId) {
      setError('Select a repository before searching.')
      return
    }

    setLoading(true)
    setError('')
    setSearched(true)
    try {
      const payload = await searchService.search({
        repositoryId: selectedRepositoryId,
        query: trimmed,
        topK: 5,
      })
      setResults(normalizeResults(payload, selectedRepository?.name))
    } catch (err) {
      setResults([])
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearch}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your indexed codebase..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <RepositorySelector
            repositories={repositories}
            value={selectedRepositoryId}
            onChange={handleRepositoryChange}
            disabled={reposLoading}
            emptyLabel={
              reposLoading ? 'Loading repositories...' : 'Select a repository'
            }
          />

          <button
            type="submit"
            disabled={loading || !query.trim() || !selectedRepositoryId}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Search is always scoped to the selected repository.
        </p>
      </form>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-12">
          <LoadingSpinner label="Searching codebase..." />
        </div>
      ) : null}

      {!loading && searched && results.length === 0 && !error ? (
        <EmptyState
          title="No results found"
          description="Try a different query, or confirm the repository has finished indexing."
        />
      ) : null}

      {!loading && results.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            {results.length} result{results.length === 1 ? '' : 's'}
            {selectedRepository ? ` in ${selectedRepository.name}` : ''}
          </p>

          {results.map((result) => {
            const lineRange =
              result.startLine != null && result.endLine != null
                ? `:${result.startLine}-${result.endLine}`
                : result.startLine != null
                  ? `:${result.startLine}`
                  : ''

            return (
              <article
                key={result.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-slate-900">
                      {result.filePath}
                      {lineRange}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {result.repository || selectedRepository?.name}
                    </p>
                  </div>
                  {result.score != null ? (
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                      Relevance {(Number(result.score) * 100).toFixed(0)}%
                    </span>
                  ) : null}
                </div>
                {result.content ? (
                  <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                    <code>{result.content}</code>
                  </pre>
                ) : null}
              </article>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export default Search
