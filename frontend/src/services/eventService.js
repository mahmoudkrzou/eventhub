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
