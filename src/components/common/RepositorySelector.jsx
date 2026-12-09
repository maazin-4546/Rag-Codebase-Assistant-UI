function RepositorySelector({
  repositories = [],
  value = '',
  onChange,
  disabled = false,
  required = true,
  className = '',
  emptyLabel = 'Select a repository',
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      disabled={disabled || repositories.length === 0}
      required={required}
      className={`rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 ${className}`}
    >
      <option value="">{emptyLabel}</option>
      {repositories.map((repo) => (
        <option key={repo.id} value={repo.id}>
          {repo.name}
        </option>
      ))}
    </select>
  )
}

export default RepositorySelector
