import api from './api'

export const searchService = {
  search({ repositoryId, query, topK = 5 } = {}) {
    return api.post('/search', {
      repository_id: repositoryId,
      query,
      top_k: topK,
    })
  },
}

export default searchService
