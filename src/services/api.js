import { env } from '../config/env'
import { ApiError, parseApiErrorDetail } from '../utils/apiError'

async function request(path, options = {}) {
  const { body, headers, ...rest } = options
  const url = `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`

  let response
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch {
    throw new ApiError('Backend unreachable. Check that the API is running.', {
      status: 0,
    })
  }

  if (!response.ok) {
    let errorBody = null
    let message = `Request failed with status ${response.status}`
    try {
      errorBody = await response.json()
      message = parseApiErrorDetail(errorBody, message)
    } catch {
      try {
        const text = await response.text()
        if (text) message = text
      } catch {
        /* ignore */
      }
    }
    throw new ApiError(message, { status: response.status, body: errorBody })
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return text || null
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) =>
    request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) =>
    request(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
}

export default api
