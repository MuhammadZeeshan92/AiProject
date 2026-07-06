import { successResponse } from '../utils/apiResponse.js'
import { getEquipment } from '../services/equipmentService.js'

export function listEquipmentController(_request, response) {
  return successResponse(response, 'Equipment retrieved successfully', { equipment: getEquipment() })
}
