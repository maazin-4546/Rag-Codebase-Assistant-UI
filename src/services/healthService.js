import api from './api'

/** GET /api/v1/health */
export const healthService = {
  check: () => api.get('/health'),
}

export default healthService
