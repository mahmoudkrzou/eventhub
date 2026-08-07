<script setup>
import { computed, onMounted, provide, ref, watch } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import UserSelector from './components/UserSelector.vue'
import { getUsers } from './services/userService'

const users = ref([])
const selectedUserId = ref(localStorage.getItem('eventhub-user-id') || '')
const usersLoading = ref(true)
const usersError = ref('')

const currentUser = computed(() => {
  return users.value.find((user) => user._id === selectedUserId.value) || null
})

provide('currentUser', currentUser)

onMounted(async () => {
  try {
    users.value = await getUsers()

    const selectedUserExists = users.value.some((user) => {
      return user._id === selectedUserId.value
    })

    if (!selectedUserExists) {
      selectedUserId.value = users.value[0]?._id || ''
    }
  } catch (error) {
    usersError.value = error.message
  } finally {
    usersLoading.value = false
  }
})

watch(selectedUserId, (userId) => {
  if (userId) {
    localStorage.setItem('eventhub-user-id', userId)
  } else {
    localStorage.removeItem('eventhub-user-id')
  }
})
</script>

<template>
  <header class="site-header">
    <nav class="navigation">
      <RouterLink class="brand" to="/events">EventHub</RouterLink>

      <div class="navigation-links">
        <RouterLink to="/events">Events</RouterLink>
        <RouterLink to="/events/new">Create event</RouterLink>
      </div>

      <UserSelector
        v-model:selected-user-id="selectedUserId"
        :users="users"
        :loading="usersLoading"
      />
    </nav>

    <p v-if="usersError" class="user-error">Could not load users: {{ usersError }}</p>
  </header>

  <main class="page-container">
    <RouterView />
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

.navigation-links a {
  color: #475569;
  font-weight: 600;
  text-decoration: none;
}

.navigation-links a.router-link-active {
  color: #2563eb;
}

.page-container {
  max-width: 70rem;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}

.user-error {
  max-width: 70rem;
  margin: 0 auto;
  padding: 0 1.25rem 0.75rem;
  color: #b91c1c;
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
}
</style>
