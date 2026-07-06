import { successResponse } from '../utils/apiResponse.js'
import { patients } from '../data/index.js'

export function listPatientsController(_request, response) {
  return successResponse(response, 'Patients retrieved successfully', { patients })
}
