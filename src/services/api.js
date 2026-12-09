import { env } from '../config/env'
import { getApiErrorMessage } from '../utils/apiError'

async function request(path, options = {}) {
  const { body, headers, ...rest } = options

  let response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error) ||
        'Unable to reach the API. Check that the backend is running.',
    )
  }

  if (!response.ok) {
    let errorPayload = null
    try {
      errorPayload = await response.json()
    } catch {
      try {
        const text = await response.text()
        errorPayload = text ? { message: text } : null
      } catch {
        errorPayload = null
      }
    }

    const message = getApiErrorMessage(errorPayload) ||
      `Request failed with status ${response.status}`
    const err = new Error(message)
    err.status = response.status
    err.detail = errorPayload?.detail
    throw err
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  return response.text()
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
