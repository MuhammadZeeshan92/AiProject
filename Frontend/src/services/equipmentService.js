import { apiClient } from './api'

export async function getEquipment() {
  const response = await apiClient.get('/equipment')
  return response.data
}
