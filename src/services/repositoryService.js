import api from './api'
import { mapRepository } from '../utils/repository'

/**
 * Repository endpoints (manual URL flow).
 * Paths are relative to `/api/v1`.
 */
export const repositoryService = {
  /** POST /repositories — register from public GitHub HTTPS URL */
  register: ({ repositoryUrl, defaultBranch = 'main' } = {}) =>
    api.post('/repositories', {
      repository_url: repositoryUrl,
      default_branch: defaultBranch,
    }),

  /** POST /repositories/{id}/clone */
  clone: (repositoryId) =>
    api.post(`/repositories/${encodeURIComponent(repositoryId)}/clone`),

  /**
   * Register then clone (recommended onboarding sequence).
   * Returns the cloned repository payload.
   */
  async onboard({ repositoryUrl, defaultBranch = 'main' } = {}) {
    const created = await repositoryService.register({
      repositoryUrl,
      defaultBranch,
    })
    const cloned = await repositoryService.clone(created.repository_id)
    return cloned
  },

  /** GET /repositories */
  async list() {
    const data = await api.get('/repositories')
    const repositories = (data.repositories || []).map(mapRepository)
    return {
      totalRepositories: data.total_repositories ?? repositories.length,
      repositories,
    }
  },
}

export default repositoryService
