/**
 * Central env access. Change VITE_API_BASE_URL in `.env` to point at any API host.
 * Restart `npm run dev` after changing env values.
 */
const trimSlash = (value) => value.replace(/\/+$/, '')

export const env = {
  apiBaseUrl: trimSlash(
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  ),
  isDev: import.meta.env.DEV,
}

export default env
