import { useRepositories } from '../../context/RepositoryContext'
import { canSearchOrAsk } from '../../utils/repository'

/**
 * Repository picker for Search / Chat.
 * Prefer indexed repos; optionally require INDEXED for the action.
 */
function RepositorySelector({
  value,
  onChange,
  requireIndexed = true,
  allowEmpty = true,
  className = '',
  id = 'repository-select',
}) {
  const { repositories, loading } = useRepositories()

  const options = requireIndexed
    ? repositories.filter((r) => canSearchOrAsk(r.status))
    : repositories

  return (
    <select
      id={id}
      value={value || ''}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={loading}
      className={
        className ||
        'rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
      }
    >
      {allowEmpty ? (
        <option value="">
          {loading ? 'Loading repositories…' : 'Select a repository'}
        </option>
      ) : null}
      {options.map((repo) => (
        <option key={repo.id} value={repo.id}>
          {repo.name}
        </option>
      ))}
      {!loading && options.length === 0 ? (
        <option value="" disabled>
          {requireIndexed
            ? 'No indexed repositories yet'
            : 'No repositories yet'}
        </option>
      ) : null}
    </select>
  )
}

export default RepositorySelector
