import api from './api'

export const repositoryService = {
  getStatus: (id) => api.get(`/repositories/${id}/status`),
  listStatus: () => api.get('/status/repositories'),
}

export default repositoryService
