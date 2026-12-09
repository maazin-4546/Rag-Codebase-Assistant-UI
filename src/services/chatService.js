import api from './api'

export const chatService = {
  ask({ repositoryId, question, topK = 5 } = {}) {
    return api.post('/ask', {
      repository_id: repositoryId,
      question,
      top_k: topK,
    })
  },
}

export default chatService
