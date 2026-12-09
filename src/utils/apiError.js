/**
 * Normalize FastAPI error bodies into a readable string.
 * - `{ detail: "..." }` → that string
 * - `{ detail: [{ msg }] }` (422) → first / joined messages
 */
export function parseApiErrorDetail(body, fallback = 'Request failed') {
  if (!body || typeof body !== 'object') return fallback

  const { detail } = body

  if (typeof detail === 'string' && detail.trim()) return detail

  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => (typeof item === 'string' ? item : item?.msg))
      .filter(Boolean)
    if (messages.length) return messages.join('; ')
  }

  if (typeof body.message === 'string' && body.message.trim()) {
    return body.message
  }

  return fallback
}

export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export default parseApiErrorDetail
