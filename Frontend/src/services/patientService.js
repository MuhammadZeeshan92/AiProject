import { apiClient } from './api'

export async function getPatients() {
  const response = await apiClient.get('/patients')
  return response.data
}
