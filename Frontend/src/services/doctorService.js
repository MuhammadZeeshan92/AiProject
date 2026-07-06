import { apiClient } from './api'

export async function getDoctors() {
  const response = await apiClient.get('/doctors')
  return response.data
}
