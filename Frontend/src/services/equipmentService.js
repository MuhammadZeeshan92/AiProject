import { createMockResponse } from './mockClient'
import { equipment } from './mockData'

export function getEquipmentCatalog() {
  return createMockResponse({ equipment })
}
