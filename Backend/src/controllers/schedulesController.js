import { errorResponse, successResponse } from '../utils/apiResponse.js'
import {
  deleteSchedule,
  generateSchedule,
  getAllSchedules,
  updateSchedule,
} from '../services/scheduleService.js'

export function listSchedulesController(_request, response) {
  return successResponse(response, 'Schedules retrieved successfully', { schedules: getAllSchedules() })
}

export function createScheduleController(request, response) {
  try {
    const result = generateSchedule(request.body)
    // result contains { schedules: [...], schedule: first, statistics: {...} }
    return successResponse(response, 'Schedule generated successfully', result, 201)
  } catch (error) {
    return errorResponse(response, error.message || 'Failed to generate schedule', error.errors || [], error.statusCode || 500)
  }
}

export function modifyScheduleController(request, response) {
  try {
    const schedule = updateSchedule(request.params.id, request.body)
    return successResponse(response, 'Schedule updated successfully', { schedule })
  } catch (error) {
    return errorResponse(response, error.message || 'Failed to update schedule', error.errors || [], error.statusCode || 500)
  }
}

export function removeScheduleController(request, response) {
  const deleted = deleteSchedule(request.params.id)
  if (!deleted) {
    return errorResponse(response, 'Schedule not found', [], 404)
  }

  return successResponse(response, 'Schedule deleted successfully', {})
}
