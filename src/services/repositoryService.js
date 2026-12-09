import api from './api'

export const repositoryService = {
  list() {
    return api.get('/repositories')
  },

  register({ repositoryUrl, defaultBranch = 'main' }) {
    return api.post('/repositories', {
      repository_url: repositoryUrl,
      default_branch: defaultBranch,
    })
  },
}

export default repositoryService
