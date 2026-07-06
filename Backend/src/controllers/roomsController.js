import { successResponse } from '../utils/apiResponse.js'
import { getRooms } from '../services/roomService.js'

export function listRoomsController(_request, response) {
  return successResponse(response, 'Operating rooms retrieved successfully', { rooms: getRooms() })
}
