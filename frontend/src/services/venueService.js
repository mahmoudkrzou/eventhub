import { apiRequest } from './api'

export async function getVenues() {
  const response = await apiRequest('/venues')

  return response.data
}
