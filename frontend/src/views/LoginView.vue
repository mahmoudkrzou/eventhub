<script setup>
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { login } from '../services/authService'

const route = useRoute()
const router = useRouter()

const form = reactive({
  email: 'ahmad@example.com',
  password: '',
})

const submitting = ref(false)
const errorMessage = ref('')

async function submitLogin() {
  submitting.value = true
  errorMessage.value = ''

  try {
    await login({
      email: form.email.trim(),
      password: form.password,
    })

    const requestedRedirect =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : '/events'

    await router.replace(requestedRedirect)
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="login-page">
    <RouterLink class="back-link" to="/events">← Back to events</RouterLink>

    <div class="login-card">
      <div>
        <h1>Log in</h1>
        <p>Sign in as one of the seeded EventHub users.</p>
      </div>

      <div class="demo-credentials">
        <strong>Demo accounts</strong>
        <span>ahmad@example.com</span>
        <span>lina@example.com</span>
        <span>omar@example.com</span>
        <span>Password: EventHub123!</span>
      </div>

      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>

      <form @submit.prevent="submitLogin">
        <label>
          <span>Email</span>
          <input v-model="form.email" type="email" autocomplete="username" required />
        </label>

        <label>
          <span>Password</span>
          <input
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            minlength="8"
            required
          />
        </label>

        <button type="submit" :disabled="submitting">
          {{ submitting ? 'Logging in…' : 'Log in' }}
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.login-page {
  max-width: 30rem;
  margin: 0 auto;
}

.back-link {
  display: inline-block;
  margin-bottom: 1.5rem;
  color: #2563eb;
  font-weight: 700;
  text-decoration: none;
}

.login-card {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
}

.login-card h1 {
  margin: 0 0 0.4rem;
  font-size: 2rem;
}

.login-card p {
  margin: 0;
  color: #64748b;
}

.demo-credentials {
  display: grid;
  gap: 0.25rem;
  padding: 1rem;
  border-radius: 0.5rem;
  background: #eff6ff;
  color: #1e40af;
  font-size: 0.9rem;
}

.login-card form,
.login-card label {
  display: grid;
  gap: 0.75rem;
}

.login-card label span {
  font-weight: 700;
}

.login-card input {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  font: inherit;
}

.login-card button {
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 0.45rem;
  background: #2563eb;
  color: white;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.login-card button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.error-message {
  padding: 0.75rem;
  border-radius: 0.45rem;
  background: #fee2e2;
  color: #b91c1c !important;
}
</style>
