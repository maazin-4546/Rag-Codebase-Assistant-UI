const ACTIVE_INDEX_STATUSES = new Set([
  'running',
  'indexing',
  'pending',
  'pending_clone',
])

const COMPLETED_STATUSES = new Set([
  'completed',
  'indexed',
  'up_to_date',
  'ready',
])

const FAILED_STATUSES = new Set(['failed', 'error'])

export function extractRepositories(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.repositories)) return payload.repositories
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.data)) return payload.data
  return []
}

export function repoDisplayName(repo = {}) {
  if (repo.full_name) return repo.full_name
  if (repo.fullName) return repo.fullName
  if (repo.name && repo.owner) return `${repo.owner}/${repo.name}`
  if (repo.name) return repo.name
  if (repo.github_repo) return repo.github_repo
  if (repo.repository_url) {
    return repo.repository_url
      .replace(/\.git$/i, '')
      .replace(/\/$/, '')
      .split('/')
      .slice(-2)
      .join('/')
  }
  return repo.repository_id || repo.id || 'Unknown repository'
}

export function normalizeRepository(raw = {}) {
  const id = raw.repository_id || raw.id || raw.github_repo_id
  const status = String(raw.status || 'pending').toLowerCase()
  const name = repoDisplayName(raw)

  return {
    ...raw,
    id: id != null ? String(id) : crypto.randomUUID(),
    repository_id: id != null ? String(id) : undefined,
    name,
    fullName: name,
    description: raw.description || raw.repository_url || '',
    status,
    defaultBranch: raw.default_branch || raw.defaultBranch || 'main',
    lastIndexedAt: raw.last_indexed_at || raw.lastIndexedAt || null,
    indexedCommitSha: raw.indexed_commit_sha || raw.indexedCommitSha || null,
    repositoryUrl: raw.repository_url || raw.html_url || raw.repositoryUrl || '',
    indexedFiles: raw.indexed_files ?? raw.indexedFiles ?? null,
    localPath: raw.local_path || null,
  }
}

export function normalizeGitHubRepository(raw = {}) {
  const githubRepoId = raw.github_repo_id ?? raw.id
  const name = repoDisplayName(raw)

  return {
    ...raw,
    github_repo_id: githubRepoId,
    id: String(githubRepoId),
    name,
    fullName: name,
    defaultBranch: raw.default_branch || 'main',
    isPrivate: Boolean(raw.is_private),
    htmlUrl: raw.html_url || '',
    status: 'available',
  }
}

export function mapUiStatus(status) {
  const value = String(status || 'pending').toLowerCase()
  if (ACTIVE_INDEX_STATUSES.has(value)) return 'indexing'
  if (FAILED_STATUSES.has(value)) return 'failed'
  if (value === 'behind') return 'behind'
  if (COMPLETED_STATUSES.has(value) || value === 'connected') {
    return value === 'ready' ? 'connected' : value === 'indexed' ? 'up_to_date' : value
  }
  if (value === 'available') return 'connected'
  return 'pending'
}

export function isIndexingActive(status) {
  return ACTIVE_INDEX_STATUSES.has(String(status || '').toLowerCase())
}

export function isIndexingTerminal(status) {
  const value = String(status || '').toLowerCase()
  return COMPLETED_STATUSES.has(value) || FAILED_STATUSES.has(value)
}

export function formatTimestamp(value) {
  if (!value) return 'Not indexed yet'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  const diffMs = Date.now() - date.getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  return date.toLocaleString()
}
