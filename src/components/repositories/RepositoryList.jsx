import { FolderGit2 } from 'lucide-react'
import RepositoryCard from './RepositoryCard'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'

function RepositoryList({
  repositories = [],
  loading = false,
  onStartIndex,
  indexingId = null,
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
        title="No repositories yet"
        description="Add a public GitHub repository URL to register, clone, and index it."
      />
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {repositories.map((repo) => (
        <RepositoryCard
          key={repo.id}
          repository={repo}
          onStartIndex={onStartIndex}
          indexing={indexingId === repo.id}
        />
      ))}
    </div>
  )
}

export default RepositoryList
