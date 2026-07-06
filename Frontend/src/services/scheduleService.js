import { apiClient } from './api'

export async function createSchedule(payload) {
  const response = await apiClient.post('/schedule', payload)
  return response.data
}

export async function getSchedules() {
  const response = await apiClient.get('/schedules')
  return response.data
}

export async function updateSchedule(scheduleId, payload) {
  const response = await apiClient.put(`/schedule/${scheduleId}`, payload)
  return response.data
}

export async function deleteSchedule(scheduleId) {
  const response = await apiClient.delete(`/schedule/${scheduleId}`)
  return response.data
}
