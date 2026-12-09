/** Derive `owner/repo` from a GitHub HTTPS URL. */
export function repoNameFromUrl(url = '') {
  try {
    const pathname = new URL(url).pathname.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '')
    const parts = pathname.split('/').filter(Boolean)
    if (parts.length >= 2) return `${parts[0]}/${parts[1]}`
    return pathname || url
  } catch {
    const cleaned = String(url).replace(/\.git$/i, '').replace(/\/+$/, '')
    const parts = cleaned.split('/').filter(Boolean)
    return parts.slice(-2).join('/') || cleaned || 'repository'
  }
}

export function formatIndexedAt(iso, emptyLabel = 'Not indexed yet') {
  if (!iso) return emptyLabel
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString()
}

/** Map API repository object → UI model */
export function mapRepository(apiRepo) {
  const url = apiRepo.repository_url || ''
  const name = repoNameFromUrl(url)

  return {
    id: apiRepo.repository_id,
    repositoryId: apiRepo.repository_id,
    name,
    fullName: name,
    repositoryUrl: url,
    description: url,
    status: apiRepo.status,
    defaultBranch: apiRepo.default_branch || 'main',
    lastIndexed: formatIndexedAt(apiRepo.last_indexed_at),
    lastIndexedAt: apiRepo.last_indexed_at ?? null,
    indexedCommitSha: apiRepo.indexed_commit_sha ?? null,
  }
}

export function isIndexed(status) {
  return status === 'INDEXED'
}

export function canStartIndexing(status) {
  return status === 'READY' || status === 'FAILED' || status === 'INDEXED'
}

export function canSearchOrAsk(status) {
  return status === 'INDEXED'
}
