import { apiRequest } from './api'

export async function getUsers() {
  const response = await apiRequest('/users')

  return response.data
}
