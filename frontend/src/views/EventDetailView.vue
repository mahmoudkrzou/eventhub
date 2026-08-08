<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getEvent, getEventAttendees, registerForEvent } from '../services/eventService'

const route = useRoute()
const currentUser = inject('currentUser')
const isAuthenticated = inject('isAuthenticated')

const event = ref(null)
const attendees = ref([])
const ticketCount = ref(1)

const loading = ref(true)
const pageError = ref('')
const registrationLoading = ref(false)
const registrationError = ref('')
const registrationSuccess = ref('')

const registeredTicketCount = computed(() => {
  return attendees.value.reduce((total, registration) => {
    return total + registration.ticketCount
  }, 0)
})

const remainingCapacity = computed(() => {
  if (!event.value) {
    return 0
  }

  return Math.max(event.value.venue.capacity - registeredTicketCount.value, 0)
})

const currentUserRegistration = computed(() => {
  if (!currentUser?.value) {
    return null
  }

  return (
    attendees.value.find((registration) => {
      return registration.user._id === currentUser.value._id
    }) || null
  )
})

async function loadEventDetails() {
  loading.value = true
  pageError.value = ''

  try {
    const [eventData, attendeesData] = await Promise.all([
      getEvent(route.params.id),
      getEventAttendees(route.params.id),
    ])

    event.value = eventData
    attendees.value = attendeesData
  } catch (error) {
    pageError.value = error.message
  } finally {
    loading.value = false
  }
}

async function submitRegistration() {
  registrationError.value = ''
  registrationSuccess.value = ''

  if (!currentUser?.value) {
    registrationError.value = 'Please log in before registering.'
    return
  }

  registrationLoading.value = true

  try {
    await registerForEvent(event.value._id, ticketCount.value)

    attendees.value = await getEventAttendees(event.value._id)
    registrationSuccess.value = 'Registration completed successfully.'
    ticketCount.value = 1
  } catch (error) {
    registrationError.value = error.message
  } finally {
    registrationLoading.value = false
  }
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('en-JO', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(dateString))
}

function formatPrice(price) {
  if (price === 0) {
    return 'Free'
  }

  return `${price.toFixed(2)} JOD`
}

watch(
  () => currentUser?.value?._id,
  () => {
    registrationError.value = ''
    registrationSuccess.value = ''
    ticketCount.value = 1
  },
)

onMounted(() => {
  loadEventDetails()
})
</script>

<template>
  <section>
    <RouterLink class="back-link" to="/events">← Back to events</RouterLink>

    <p v-if="loading" class="status-message">Loading event…</p>

    <div v-else-if="pageError" class="status-message error-message">
      <p>Could not load this event: {{ pageError }}</p>
      <RouterLink to="/events">Return to events</RouterLink>
    </div>

    <template v-else-if="event">
      <article class="event-layout">
        <div class="event-information">
          <div class="categories">
            <span v-for="category in event.categories" :key="category">
              {{ category }}
            </span>
          </div>

          <h1>{{ event.title }}</h1>
          <p class="description">{{ event.description }}</p>

          <dl class="details">
            <div>
              <dt>Date and time</dt>
              <dd>{{ formatDate(event.startsAt) }}</dd>
            </div>

            <div>
              <dt>Price</dt>
              <dd>{{ formatPrice(event.price) }}</dd>
            </div>

            <div>
              <dt>Venue</dt>
              <dd>
                {{ event.venue.name }}<br />
                {{ event.venue.address }}, {{ event.venue.city }}
              </dd>
            </div>

            <div>
              <dt>Organizer</dt>
              <dd>
                {{ event.organizer.name }}<br />
                {{ event.organizer.email }}
              </dd>
            </div>

            <div>
              <dt>Capacity</dt>
              <dd>{{ remainingCapacity }} of {{ event.venue.capacity }} tickets remaining</dd>
            </div>
          </dl>
        </div>

        <aside class="registration-panel">
          <h2>Register</h2>

          <div v-if="!isAuthenticated" class="login-prompt">
            <p>Log in to register for this event.</p>

            <RouterLink
              :to="{
                name: 'login',
                query: {
                  redirect: route.fullPath,
                },
              }"
            >
              Log in
            </RouterLink>
          </div>

          <template v-else>
            <p>
              Registering as
              <strong>{{ currentUser.name }}</strong>
            </p>

            <p v-if="registrationSuccess" class="feedback success-feedback">
              {{ registrationSuccess }}
            </p>

            <p v-else-if="currentUserRegistration" class="existing-registration">
              This user is already registered for
              {{ currentUserRegistration.ticketCount }}
              {{ currentUserRegistration.ticketCount === 1 ? 'ticket' : 'tickets' }}.
            </p>

            <form v-else @submit.prevent="submitRegistration">
              <label>
                <span>Number of tickets</span>

                <input
                  v-model.number="ticketCount"
                  type="number"
                  min="1"
                  :max="remainingCapacity"
                  required
                  :disabled="registrationLoading || remainingCapacity === 0"
                />
              </label>

              <button type="submit" :disabled="registrationLoading || remainingCapacity === 0">
                {{
                  registrationLoading
                    ? 'Registering…'
                    : remainingCapacity === 0
                      ? 'Event is full'
                      : 'Register'
                }}
              </button>
            </form>

            <p v-if="registrationError" class="feedback error-feedback">
              {{ registrationError }}
            </p>
          </template>
        </aside>
      </article>

      <section class="attendees-section">
        <h2>Attendees</h2>

        <p v-if="attendees.length === 0">No one has registered for this event yet.</p>

        <div v-else class="attendee-list">
          <article v-for="registration in attendees" :key="registration._id" class="attendee">
            <div>
              <strong>{{ registration.user.name }}</strong>
              <span>{{ registration.user.email }}</span>
            </div>

            <span>
              {{ registration.ticketCount }}
              {{ registration.ticketCount === 1 ? 'ticket' : 'tickets' }}
            </span>
          </article>
        </div>
      </section>
    </template>
  </section>
</template>

<style scoped>
.back-link {
  display: inline-block;
  margin-bottom: 1.5rem;
  color: #2563eb;
  font-weight: 700;
  text-decoration: none;
}

.status-message {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
  text-align: center;
}

.error-message {
  border-color: #fecaca;
  color: #b91c1c;
}

.event-layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(17rem, 1fr);
  gap: 2rem;
  align-items: start;
}

.event-information,
.registration-panel,
.attendees-section {
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
}

.event-information h1 {
  margin: 0.75rem 0;
  font-size: 2rem;
}

.description {
  color: #475569;
  line-height: 1.7;
}

.categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.categories span {
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 0.75rem;
  font-weight: 700;
}

.details {
  display: grid;
  gap: 1rem;
  margin: 1.5rem 0 0;
}

.details div {
  display: grid;
  grid-template-columns: 8rem 1fr;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.details dt {
  color: #64748b;
  font-weight: 700;
}

.details dd {
  margin: 0;
}

.registration-panel h2,
.attendees-section h2 {
  margin-top: 0;
}

.registration-panel form,
.registration-panel label {
  display: grid;
  gap: 0.75rem;
}

.registration-panel label span {
  font-weight: 700;
}

.registration-panel input {
  width: 100%;
  padding: 0.65rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  font: inherit;
}

.registration-panel button {
  padding: 0.7rem 1rem;
  border: 0;
  border-radius: 0.45rem;
  background: #2563eb;
  color: white;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.registration-panel button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.existing-registration {
  padding: 0.75rem;
  border-radius: 0.45rem;
  background: #fef3c7;
  color: #92400e;
}

.feedback {
  padding: 0.75rem;
  border-radius: 0.45rem;
}

.error-feedback {
  background: #fee2e2;
  color: #b91c1c;
}

.success-feedback {
  background: #dcfce7;
  color: #166534;
}

.attendees-section {
  margin-top: 2rem;
}

.attendee-list {
  display: grid;
  gap: 0.75rem;
}

.attendee {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.45rem;
}

.attendee div {
  display: grid;
  gap: 0.2rem;
}

.attendee div span {
  color: #64748b;
  font-size: 0.875rem;
}

.login-prompt {
  display: grid;
  gap: 0.75rem;
}

.login-prompt p {
  margin: 0;
  color: #475569;
}

.login-prompt a {
  display: inline-block;
  justify-self: start;
  padding: 0.65rem 1rem;
  border-radius: 0.45rem;
  background: #2563eb;
  color: white;
  font-weight: 700;
  text-decoration: none;
}

@media (max-width: 750px) {
  .event-layout {
    grid-template-columns: 1fr;
  }

  .details div {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
}
</style>
