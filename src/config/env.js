/**
 * Central env access. Change VITE_API_BASE_URL in `.env` to point at any API host.
 * Restart `npm run dev` after changing env values.
 *
 * Host only (e.g. http://localhost:8000) — the `/api/v1` prefix is appended here.
 */
const trimSlash = (value) => value.replace(/\/+$/, '')

const rawHost = trimSlash(
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
)

/** Host without API version prefix */
export const apiHost = rawHost.replace(/\/api\/v1$/i, '')

/** Full API root used by the HTTP client: `{host}/api/v1` */
export const env = {
  apiHost,
  apiBaseUrl: `${apiHost}/api/v1`,
  isDev: import.meta.env.DEV,
}

export default env
