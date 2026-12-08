import api from './api'

export const searchService = {
  search: ({ query, repositoryId, type } = {}) =>
    api.post('/search', { query, repository_id: repositoryId, type }),
}

export default searchService
