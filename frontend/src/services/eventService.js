import { apiRequest } from './api'

export async function getEvents({ query = '', city = '', category = '', page = 1, size = 6 } = {}) {
  const searchParams = new URLSearchParams()

  if (query.trim()) {
    searchParams.set('q', query.trim())
  }

  if (city.trim()) {
    searchParams.set('city', city.trim())
  }

  if (category.trim()) {
    searchParams.set('category', category.trim())
  }

  searchParams.set('page', page.toString())
  searchParams.set('size', size.toString())

  return apiRequest(`/events?${searchParams.toString()}`)
}

export async function getEvent(eventId) {
  const response = await apiRequest(`/events/${eventId}`)

  return response.data
}

export async function getEventAttendees(eventId) {
  const response = await apiRequest(`/events/${eventId}/attendees`)

  return response.data
}

export async function registerForEvent(eventId, ticketCount) {
  const response = await apiRequest(`/events/${eventId}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ticketCount,
    }),
  })

  return response.data
}

export async function createEvent(eventData) {
  const response = await apiRequest('/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(eventData),
  })

  return response.data
}
