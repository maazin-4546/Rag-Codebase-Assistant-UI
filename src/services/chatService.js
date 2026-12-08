import api from './api'

export const chatService = {
  ask: ({ question, repositoryId, sessionId } = {}) =>
    api.post('/ask', {
      question,
      repository_id: repositoryId,
      session_id: sessionId,
    }),
}

export default chatService
