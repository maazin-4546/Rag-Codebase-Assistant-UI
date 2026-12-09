import api from './api'

/**
 * POST /api/v1/search
 * Scoped to one repository_id per request.
 */
export const searchService = {
  search: ({ repositoryId, query, topK = 5 } = {}) =>
    api.post('/search', {
      repository_id: repositoryId,
      query,
      top_k: topK,
    }),
}

export default searchService
