import { FolderGit2 } from 'lucide-react'
import RepositoryCard from './RepositoryCard'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'

function RepositoryList({
  repositories = [],
  loading = false,
  indexingId = '',
  onSelect,
  onIndex,
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16">
        <LoadingSpinner label="Loading repositories..." />
      </div>
    )
  }

  if (!repositories.length) {
    return (
      <EmptyState
        icon={FolderGit2}
        title="No repositories connected"
        description="Register a GitHub repository URL to start indexing and asking questions."
      />
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {repositories.map((repo) => (
        <RepositoryCard
          key={repo.id}
          repository={repo}
          onSelect={onSelect}
          onIndex={onIndex}
          indexing={indexingId === repo.id}
        />
      ))}
    </div>
  )
}

export default RepositoryList
