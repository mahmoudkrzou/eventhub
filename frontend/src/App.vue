<script setup>
import { onMounted, provide, ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthSession } from './auth/authSession'
import { logout, restoreAuthSession } from './services/authService'

const router = useRouter()

const { accessToken, currentUser, isAuthenticated } = useAuthSession()

const authInitializing = ref(Boolean(accessToken.value))
const authError = ref('')

provide('currentUser', currentUser)
provide('isAuthenticated', isAuthenticated)

onMounted(async () => {
  if (!accessToken.value) {
    authInitializing.value = false
    return
  }

  try {
    await restoreAuthSession()
  } catch {
    authError.value = 'Your session expired. Please log in again.'

    if (router.currentRoute.value.meta.requiresAuth) {
      await router.replace({
        name: 'login',
        query: {
          redirect: router.currentRoute.value.fullPath,
        },
      })
    }
  } finally {
    authInitializing.value = false
  }
})

async function handleLogout() {
  logout()
  authError.value = ''

  await router.push({
    name: 'events',
  })
}
</script>

<template>
  <header class="site-header">
    <nav class="navigation">
      <RouterLink class="brand" to="/events"> EventHub </RouterLink>

      <div class="navigation-links">
        <RouterLink to="/events">Events</RouterLink>

        <RouterLink v-if="isAuthenticated" to="/events/new"> Create event </RouterLink>
      </div>

      <div v-if="authInitializing" class="auth-status">Checking session…</div>

      <div v-else-if="currentUser" class="authenticated-user">
        <span>
          Signed in as
          <strong>{{ currentUser.name }}</strong>
        </span>

        <button type="button" @click="handleLogout">Log out</button>
      </div>

      <RouterLink v-else class="login-link" to="/login"> Log in </RouterLink>
    </nav>

    <p v-if="authError" class="auth-error">
      {{ authError }}
    </p>
  </header>

  <main class="page-container">
    <p v-if="authInitializing" class="loading-message">Restoring your session…</p>

    <RouterView v-else />
  </main>
</template>

<style scoped>
.site-header {
  border-bottom: 1px solid #e2e8f0;
  background: white;
}

.navigation {
  max-width: 70rem;
  min-height: 4rem;
  margin: 0 auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.brand {
  color: #0f172a;
  font-size: 1.25rem;
  font-weight: 800;
  text-decoration: none;
}

.navigation-links {
  display: flex;
  gap: 1rem;
  margin-right: auto;
}

.navigation-links a,
.login-link {
  color: #475569;
  font-weight: 600;
  text-decoration: none;
}

.navigation-links a.router-link-active,
.login-link.router-link-active {
  color: #2563eb;
}

.authenticated-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.authenticated-user span,
.auth-status {
  color: #475569;
  font-size: 0.875rem;
}

.authenticated-user button {
  padding: 0.45rem 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.4rem;
  background: white;
  color: #334155;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.page-container {
  max-width: 70rem;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}

.auth-error {
  max-width: 70rem;
  margin: 0 auto;
  padding: 0 1.25rem 0.75rem;
  color: #b91c1c;
}

.loading-message {
  padding: 2rem;
  text-align: center;
}

@media (max-width: 700px) {
  .navigation {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.75rem;
  }

  .navigation-links {
    margin-right: 0;
  }

  .authenticated-user {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
