import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2, Search as SearchIcon } from 'lucide-react'
import RepositorySelector from '../components/common/RepositorySelector'
import EmptyState from '../components/common/EmptyState'
import { useRepositories } from '../context/RepositoryContext'
import { searchService } from '../services/searchService'

function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    repositories,
    selectedRepositoryId,
    setSelectedRepositoryId,
    indexedRepositories,
  } = useRepositories()

  const paramRepo = searchParams.get('repo') || ''
  const [query, setQuery] = useState('')
  const [repositoryId, setRepositoryId] = useState(
    paramRepo || selectedRepositoryId || '',
  )
  const [languageFilter, setLanguageFilter] = useState('all')
  const [results, setResults] = useState([])
  const [totalResults, setTotalResults] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (paramRepo) {
      setRepositoryId(paramRepo)
      setSelectedRepositoryId(paramRepo)
    } else if (!repositoryId && indexedRepositories[0]) {
      setRepositoryId(indexedRepositories[0].id)
    }
  }, [paramRepo, indexedRepositories, repositoryId, setSelectedRepositoryId])

  const handleRepoChange = (id) => {
    setRepositoryId(id)
    setSelectedRepositoryId(id)
    if (id) setSearchParams({ repo: id })
    else setSearchParams({})
  }

  const selectedRepo = repositories.find((r) => r.id === repositoryId)

  const languages = useMemo(() => {
    const set = new Set(
      results.map((r) => r.language).filter(Boolean),
    )
    return ['all', ...Array.from(set).sort()]
  }, [results])

  const filteredResults = useMemo(() => {
    if (languageFilter === 'all') return results
    return results.filter((r) => r.language === languageFilter)
  }, [results, languageFilter])

  const handleSearch = async (event) => {
    event.preventDefault()
    const q = query.trim()
    if (!q) {
      setResults([])
      setTotalResults(0)
      setSearched(true)
      return
    }
    if (!repositoryId) {
      setError('Select an indexed repository before searching.')
      return
    }

    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      const data = await searchService.search({
        repositoryId,
        query: q,
        topK: 8,
      })
      setResults(data.results || [])
      setTotalResults(data.total_results ?? data.results?.length ?? 0)
      setLanguageFilter('all')
    } catch (err) {
      setResults([])
      setTotalResults(0)
      setError(err.message || 'Search failed')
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
              disabled={loading}
            />
          </div>

          <RepositorySelector
            value={repositoryId}
            onChange={handleRepoChange}
            requireIndexed
          />

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === 'all' ? 'All languages' : lang}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading || !query.trim() || !repositoryId}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Search
          </button>
        </div>
        {!indexedRepositories.length ? (
          <p className="mt-3 text-xs text-amber-700">
            No indexed repositories yet. Add a repo and wait for indexing to
            complete before searching.
          </p>
        ) : null}
      </form>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="space-y-3">
        {searched ? (
          <p className="text-sm text-slate-500">
            {filteredResults.length} of {totalResults} result
            {totalResults === 1 ? '' : 's'}
            {selectedRepo ? ` in ${selectedRepo.name}` : ''}
          </p>
        ) : null}

        {!loading && searched && filteredResults.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title="No results"
            description="Try a different query or repository."
          />
        ) : null}

        {filteredResults.map((result) => (
          <article
            key={result.chunk_id || `${result.file_path}-${result.start_line}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-medium text-slate-900">
                  {result.file_path}
                  {result.start_line != null && result.end_line != null
                    ? `:${result.start_line}-${result.end_line}`
                    : ''}
                </p>
                <p className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                  {result.symbol_name ? (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">
                      {result.symbol_name}
                    </span>
                  ) : null}
                  {result.language ? <span>{result.language}</span> : null}
                  {result.chunk_type ? <span>· {result.chunk_type}</span> : null}
                  {Array.isArray(result.matched_by) && result.matched_by.length ? (
                    <span>· matched by {result.matched_by.join(', ')}</span>
                  ) : null}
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
        ))}
      </div>
    </div>
  )
}

export default Search
