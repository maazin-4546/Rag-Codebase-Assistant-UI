import api from './api'

/** Endpoints aligned with the FastAPI integration guide. */
export const githubService = {
  connect: () => api.get('/github/connect'),
  listRepositories: () => api.get('/github/repositories'),
  onboardRepository: (id, payload = {}) =>
    api.post(`/github/repositories/${id}/onboard`, payload),
}

export default githubService
