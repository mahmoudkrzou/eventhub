<script setup>
import { onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getEvents } from '../services/eventService'

const events = ref([])
const pagination = ref({
  page: 1,
  size: 6,
  total: 0,
  totalPages: 0,
})

const filters = reactive({
  query: '',
  city: '',
  category: '',
})

const loading = ref(false)
const errorMessage = ref('')

async function loadEvents(page = 1) {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await getEvents({
      query: filters.query,
      city: filters.city,
      category: filters.category,
      page,
      size: pagination.value.size,
    })

    events.value = response.data
    pagination.value = response.pagination
  } catch (error) {
    events.value = []
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  loadEvents(1)
}

function clearFilters() {
  filters.query = ''
  filters.city = ''
  filters.category = ''

  loadEvents(1)
}

function goToPage(page) {
  if (
    page < 1 ||
    page > pagination.value.totalPages ||
    page === pagination.value.page ||
    loading.value
  ) {
    return
  }

  loadEvents(page)
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('en-JO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString))
}

function formatPrice(price) {
  if (price === 0) {
    return 'Free'
  }

  return `${price.toFixed(2)} JOD`
}

onMounted(() => {
  loadEvents()
})
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <h1>Events</h1>
        <p>Find workshops, meetups, and community events.</p>
      </div>

      <RouterLink class="primary-link" to="/events/new">Create event</RouterLink>
    </div>

    <form class="filters" @submit.prevent="applyFilters">
      <label>
        <span>Search</span>
        <input v-model="filters.query" type="search" placeholder="Search title or description" />
      </label>

      <label>
        <span>City</span>
        <input v-model="filters.city" type="text" placeholder="For example: Amman" />
      </label>

      <label>
        <span>Category</span>
        <input v-model="filters.category" type="text" placeholder="For example: workshop" />
      </label>

      <div class="filter-actions">
        <button class="primary-button" type="submit" :disabled="loading">Search</button>

        <button class="secondary-button" type="button" :disabled="loading" @click="clearFilters">
          Clear
        </button>
      </div>
    </form>

    <p v-if="errorMessage" class="status-message error-message">
      Could not load events: {{ errorMessage }}
    </p>

    <p v-else-if="loading" class="status-message">Loading events…</p>

    <p v-else-if="events.length === 0" class="status-message">No events matched your search.</p>

    <template v-else>
      <p class="result-count">
        {{ pagination.total }} {{ pagination.total === 1 ? 'event' : 'events' }} found
      </p>

      <div class="event-grid">
        <article v-for="event in events" :key="event._id" class="event-card">
          <div class="event-card-content">
            <div class="categories">
              <span v-for="category in event.categories" :key="category">
                {{ category }}
              </span>
            </div>

            <h2>{{ event.title }}</h2>

            <p class="event-description">{{ event.description }}</p>

            <dl class="event-details">
              <div>
                <dt>Date</dt>
                <dd>{{ formatDate(event.startsAt) }}</dd>
              </div>

              <div>
                <dt>Venue</dt>
                <dd>{{ event.venue.name }}, {{ event.venue.city }}</dd>
              </div>

              <div>
                <dt>Price</dt>
                <dd>{{ formatPrice(event.price) }}</dd>
              </div>
            </dl>
          </div>

          <RouterLink class="event-link" :to="`/events/${event._id}`"> View details </RouterLink>
        </article>
      </div>

      <nav v-if="pagination.totalPages > 1" class="pagination" aria-label="Events pagination">
        <button
          class="secondary-button"
          type="button"
          :disabled="pagination.page === 1 || loading"
          @click="goToPage(pagination.page - 1)"
        >
          Previous
        </button>

        <span>Page {{ pagination.page }} of {{ pagination.totalPages }}</span>

        <button
          class="secondary-button"
          type="button"
          :disabled="pagination.page === pagination.totalPages || loading"
          @click="goToPage(pagination.page + 1)"
        >
          Next
        </button>
      </nav>
    </template>
  </section>
</template>

<style scoped>
.page-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

.page-heading h1 {
  margin: 0 0 0.35rem;
  font-size: 2rem;
}

.page-heading p {
  margin: 0;
  color: #64748b;
}

.primary-link,
.primary-button {
  border: 0;
  border-radius: 0.45rem;
  background: #2563eb;
  color: white;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.primary-link {
  padding: 0.7rem 1rem;
}

.primary-button {
  padding: 0.65rem 1rem;
}

.secondary-button {
  padding: 0.6rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  background: white;
  color: #334155;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.filters {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  align-items: end;
  gap: 1rem;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
}

.filters label {
  display: grid;
  gap: 0.4rem;
}

.filters label span {
  font-size: 0.875rem;
  font-weight: 700;
}

.filters input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  font: inherit;
}

.filter-actions {
  display: flex;
  gap: 0.5rem;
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

.result-count {
  color: #64748b;
}

.event-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.event-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
}

.event-card-content {
  flex: 1;
  padding: 1.25rem;
}

.event-card h2 {
  margin: 0.75rem 0;
  font-size: 1.25rem;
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

.event-description {
  color: #475569;
  line-height: 1.6;
}

.event-details {
  display: grid;
  gap: 0.65rem;
  margin: 1rem 0 0;
}

.event-details div {
  display: grid;
  grid-template-columns: 4rem 1fr;
  gap: 0.5rem;
}

.event-details dt {
  color: #64748b;
  font-weight: 700;
}

.event-details dd {
  margin: 0;
}

.event-link {
  padding: 0.85rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  color: #2563eb;
  font-weight: 700;
  text-decoration: none;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 2rem;
}

@media (max-width: 850px) {
  .filters {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 650px) {
  .page-heading {
    flex-direction: column;
  }

  .filters,
  .event-grid {
    grid-template-columns: 1fr;
  }
}
</style>
