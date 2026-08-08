import { getStoredAccessToken } from '../auth/authSession'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl) {
  throw new Error('VITE_API_BASE_URL is not configured')
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers)
  const accessToken = getStoredAccessToken()

  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
  })

  const responseBody = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(responseBody?.message || 'API request failed')

    error.status = response.status
    error.details = responseBody?.errors || []

    throw error
  }

  return responseBody
}
