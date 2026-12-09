import api from './api'
import { env } from '../config/env'

/** Endpoints aligned with the FastAPI integration guide. */
export const githubService = {
  /** Browser redirect — do not call via fetch/Axios. */
  connect() {
    window.location.href = `${env.apiBaseUrl}/github/connect`
  },

  listRepositories() {
    return api.get('/github/repositories')
  },

  onboardRepository(githubRepoId) {
    return api.post(`/github/repositories/${githubRepoId}/onboard`)
  },
}

export default githubService
