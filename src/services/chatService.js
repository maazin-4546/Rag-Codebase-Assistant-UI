import api from './api'

/**
 * POST /api/v1/ask
 * Stateless RAG Q&A — conversation history is kept on the client only.
 */
export const chatService = {
  ask: ({ repositoryId, question, topK = 5 } = {}) =>
    api.post('/ask', {
      repository_id: repositoryId,
      question,
      top_k: topK,
    }),
}

export default chatService
