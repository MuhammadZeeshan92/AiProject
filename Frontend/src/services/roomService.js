import { createMockResponse } from './mockClient'
import { rooms } from './mockData'

export function getRooms() {
  return createMockResponse({ rooms })
}
