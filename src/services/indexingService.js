import api from './api'

export const indexingService = {
  start(repositoryId) {
    return api.post(`/repositories/${repositoryId}/index`)
  },

  getStatus(repositoryId) {
    return api.get(`/repositories/${repositoryId}/index/status`)
  },
}

export default indexingService
