import { computed, ref } from 'vue'

const accessTokenKey = 'eventhub-access-token'
const currentUserKey = 'eventhub-current-user'

function readStoredUser() {
  const storedUser = sessionStorage.getItem(currentUserKey)

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser)
  } catch {
    sessionStorage.removeItem(currentUserKey)
    return null
  }
}

const accessToken = ref(sessionStorage.getItem(accessTokenKey) || '')
const currentUser = ref(readStoredUser())

const isAuthenticated = computed(() => {
  return Boolean(accessToken.value && currentUser.value)
})

function setAuthSession(session) {
  accessToken.value = session.accessToken
  currentUser.value = session.user

  sessionStorage.setItem(accessTokenKey, session.accessToken)
  sessionStorage.setItem(currentUserKey, JSON.stringify(session.user))
}

function clearAuthSession() {
  accessToken.value = ''
  currentUser.value = null

  sessionStorage.removeItem(accessTokenKey)
  sessionStorage.removeItem(currentUserKey)
}

function getStoredAccessToken() {
  return sessionStorage.getItem(accessTokenKey) || ''
}

export function useAuthSession() {
  return {
    accessToken,
    clearAuthSession,
    currentUser,
    isAuthenticated,
    setAuthSession,
  }
}

export { getStoredAccessToken }
