import { createMockResponse } from './mockClient'
import { doctors } from './mockData'

export function getDoctors() {
  return createMockResponse({ doctors })
}
