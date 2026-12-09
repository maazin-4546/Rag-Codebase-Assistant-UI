import api from './api'
import { ApiError } from '../utils/apiError'

const POLL_INTERVAL_MS = 2500

/**
 * Indexing endpoints.
 * `repository_id` is always a query parameter.
 */
export const indexingService = {
  /** POST /index?repository_id= — 202 Accepted; 409 means already running */
  async start(repositoryId) {
    try {
      return await api.post(
        `/index?repository_id=${encodeURIComponent(repositoryId)}`,
      )
    } catch (error) {
      // Already queued/running — continue polling instead of failing hard
      if (error instanceof ApiError && error.status === 409) {
        return {
          status: 'queued',
          message: error.message || 'Indexing already in progress.',
          alreadyRunning: true,
        }
      }
      throw error
    }
  },

  /** GET /index/status?repository_id= */
  getStatus: (repositoryId) =>
    api.get(
      `/index/status?repository_id=${encodeURIComponent(repositoryId)}`,
    ),

  /**
   * Poll until status is completed or failed.
   * @param {string} repositoryId
   * @param {{ intervalMs?: number, signal?: AbortSignal, onUpdate?: (status) => void }} [options]
   */
  async pollUntilDone(repositoryId, options = {}) {
    const { intervalMs = POLL_INTERVAL_MS, signal, onUpdate } = options

    for (;;) {
      if (signal?.aborted) {
        throw new DOMException('Polling aborted', 'AbortError')
      }

      const status = await indexingService.getStatus(repositoryId)
      onUpdate?.(status)

      if (status.status === 'completed' || status.status === 'failed') {
        return status
      }

      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, intervalMs)
        const onAbort = () => {
          clearTimeout(timer)
          reject(new DOMException('Polling aborted', 'AbortError'))
        }
        if (signal) {
          if (signal.aborted) {
            onAbort()
            return
          }
          signal.addEventListener('abort', onAbort, { once: true })
        }
      })
    }
  },
}

export default indexingService
