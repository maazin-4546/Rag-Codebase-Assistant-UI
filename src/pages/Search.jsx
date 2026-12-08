import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { repositories, searchResults as seedResults } from '../data/mockData'

function Search() {
  const [searchParams] = useSearchParams()
  const initialRepo = searchParams.get('repo') || 'all'

  const [query, setQuery] = useState('authentication jwt')
  const [repositoryId, setRepositoryId] = useState(initialRepo)
  const [type, setType] = useState('all')
  const [results, setResults] = useState(seedResults)

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const repoOk =
        repositoryId === 'all' ||
        repositories.find((r) => r.id === repositoryId)?.name === result.repository
      const typeOk = type === 'all' || result.type === type
      return repoOk && typeOk
    })
  }, [results, repositoryId, type])

  const handleSearch = (event) => {
    event.preventDefault()
    if (!query.trim()) {
      setResults([])
      return
    }
    // UI-first: keep mock results filtered by UI controls
    setResults(seedResults)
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

          <select
            value={repositoryId}
            onChange={(e) => setRepositoryId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="all">All repositories</option>
            {repositories.map((repo) => (
              <option key={repo.id} value={repo.id}>
                {repo.name}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="all">All types</option>
            <option value="code">Code</option>
            <option value="docs">Docs</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Search
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <p className="text-sm text-slate-500">
          {filteredResults.length} result{filteredResults.length === 1 ? '' : 's'}
        </p>

        {filteredResults.map((result) => (
          <article
            key={result.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-medium text-slate-900">
                  {result.filePath}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {result.repository} · {result.type}
                </p>
              </div>
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                Relevance {(result.score * 100).toFixed(0)}%
              </span>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
              <code>{result.snippet}</code>
            </pre>
          </article>
        ))}
      </div>
    </div>
  )
}

export default Search
