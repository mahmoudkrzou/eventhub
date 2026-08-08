<script setup>
import { inject, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { createEvent } from '../services/eventService'
import { getVenues } from '../services/venueService'

const router = useRouter()
const currentUser = inject('currentUser')

const venues = ref([])
const loadingOptions = ref(true)
const submitting = ref(false)
const formError = ref('')
const fieldErrors = ref([])

const form = reactive({
  title: '',
  description: '',
  startsAt: '',
  price: 0,
  venue: '',
  categories: '',
})

onMounted(async () => {
  try {
    venues.value = await getVenues()
    form.venue = venues.value[0]?._id || ''
  } catch (error) {
    formError.value = `Could not load form options: ${error.message}`
  } finally {
    loadingOptions.value = false
  }
})

async function submitForm() {
  formError.value = ''
  fieldErrors.value = []

  const categories = form.categories
    .split(',')
    .map((category) => category.trim().toLowerCase())
    .filter(Boolean)

  if (categories.length === 0) {
    fieldErrors.value = [
      {
        field: 'categories',
        message: 'Enter at least one category',
      },
    ]

    return
  }

  submitting.value = true

  try {
    const createdEvent = await createEvent({
      title: form.title.trim(),
      description: form.description.trim(),
      startsAt: new Date(form.startsAt).toISOString(),
      price: Number(form.price),
      venue: form.venue,
      categories: [...new Set(categories)],
    })

    await router.push(`/events/${createdEvent._id}`)
  } catch (error) {
    formError.value = error.message
    fieldErrors.value = error.details
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="create-page">
    <RouterLink class="back-link" to="/events">← Back to events</RouterLink>

    <div class="page-heading">
      <h1>Create an event</h1>
      <p>Add a new event to EventHub.</p>
    </div>

    <p v-if="loadingOptions" class="status-message">Loading form options…</p>

    <form v-else class="event-form" @submit.prevent="submitForm">
      <p v-if="formError" class="form-message error-message">
        {{ formError }}
      </p>

      <ul v-if="fieldErrors.length > 0" class="validation-errors">
        <li v-for="error in fieldErrors" :key="`${error.field}-${error.message}`">
          <strong v-if="error.field">{{ error.field }}:</strong>
          {{ error.message }}
        </li>
      </ul>

      <label class="full-width">
        <span>Title</span>
        <input
          v-model="form.title"
          type="text"
          maxlength="120"
          required
          placeholder="For example: JavaScript Fundamentals"
        />
      </label>

      <label class="full-width">
        <span>Description</span>
        <textarea
          v-model="form.description"
          rows="6"
          maxlength="2000"
          required
          placeholder="Describe what attendees will learn or experience."
        ></textarea>
      </label>

      <label>
        <span>Date and time</span>
        <input v-model="form.startsAt" type="datetime-local" required />
      </label>

      <label>
        <span>Price in JOD</span>
        <input v-model.number="form.price" type="number" min="0" step="0.01" required />
      </label>

      <label>
        <span>Venue</span>
        <select v-model="form.venue" required>
          <option value="" disabled>Select a venue</option>

          <option v-for="venue in venues" :key="venue._id" :value="venue._id">
            {{ venue.name }} — {{ venue.city }}
          </option>
        </select>
      </label>

      <div class="organizer-summary">
        <span>Organizer</span>
        <strong>{{ currentUser.name }}</strong>
        <small> The organizer is determined by the authenticated account. </small>
      </div>

      <label class="full-width">
        <span>Categories</span>
        <input
          v-model="form.categories"
          type="text"
          required
          placeholder="technology, workshop, networking"
        />

        <small> Separate multiple categories with commas. </small>
      </label>

      <div class="form-actions full-width">
        <RouterLink class="cancel-link" to="/events">Cancel</RouterLink>

        <button type="submit" :disabled="submitting || loadingOptions">
          {{ submitting ? 'Creating…' : 'Create event' }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.create-page {
  max-width: 50rem;
  margin: 0 auto;
}

.back-link {
  display: inline-block;
  margin-bottom: 1.5rem;
  color: #2563eb;
  font-weight: 700;
  text-decoration: none;
}

.page-heading {
  margin-bottom: 1.5rem;
}

.page-heading h1 {
  margin: 0 0 0.4rem;
  font-size: 2rem;
}

.page-heading p {
  margin: 0;
  color: #64748b;
}

.status-message {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
  text-align: center;
}

.event-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
}

.event-form label {
  display: grid;
  align-content: start;
  gap: 0.45rem;
}

.event-form label span {
  font-weight: 700;
}

.event-form input,
.event-form textarea,
.event-form select {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  background: white;
  font: inherit;
}

.event-form textarea {
  resize: vertical;
}

.event-form small {
  color: #64748b;
}

.full-width {
  grid-column: 1 / -1;
}

.form-message,
.validation-errors {
  grid-column: 1 / -1;
  padding: 0.85rem;
  border-radius: 0.45rem;
}

.error-message,
.validation-errors {
  border: 1px solid #fecaca;
  background: #fee2e2;
  color: #b91c1c;
}

.validation-errors {
  margin: 0;
  padding-left: 2rem;
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 0.5rem;
}

.cancel-link {
  color: #475569;
  font-weight: 700;
  text-decoration: none;
}

.form-actions button {
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 0.45rem;
  background: #2563eb;
  color: white;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.form-actions button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.organizer-summary {
  display: grid;
  align-content: start;
  gap: 0.45rem;
  padding: 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.45rem;
  background: #f8fafc;
}

.organizer-summary span {
  font-weight: 700;
}

.organizer-summary small {
  color: #64748b;
}

@media (max-width: 650px) {
  .event-form {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }
}
</style>
