import { getStoredAccessToken, useAuthSession } from '../auth/authSession'
import { apiRequest } from './api'

const { clearAuthSession, setAuthSession } = useAuthSession()

export async function login(credentials) {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  setAuthSession({
    accessToken: response.data.accessToken,
    user: response.data.user,
  })

  return response.data.user
}

export async function restoreAuthSession() {
  const accessToken = getStoredAccessToken()

  if (!accessToken) {
    return null
  }

  try {
    const response = await apiRequest('/auth/me')

    setAuthSession({
      accessToken,
      user: response.data.user,
    })

    return response.data.user
  } catch (error) {
    clearAuthSession()
    throw error
  }
}

export function logout() {
  clearAuthSession()
}
