import { apiClient } from './api'

export async function getRooms() {
  const response = await apiClient.get('/rooms')
  return response.data
}
