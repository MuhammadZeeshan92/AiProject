import { successResponse } from '../utils/apiResponse.js'
import { getDoctors } from '../services/doctorService.js'

export function listDoctorsController(_request, response) {
  return successResponse(response, 'Doctors retrieved successfully', { doctors: getDoctors() })
}
