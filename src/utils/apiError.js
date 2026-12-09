export function getApiErrorMessage(error) {
  const detail = error?.detail ?? error?.response?.data?.detail
  const message = error?.message ?? error?.response?.data?.message

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || item?.message || JSON.stringify(item))
      .join('; ')
  }

  if (typeof detail === 'string' && detail.trim()) return detail
  if (typeof message === 'string' && message.trim()) return message

  return 'Something went wrong. Please try again.'
}
