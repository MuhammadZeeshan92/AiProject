import { applyAC3 } from './ac3.js'
import { applyForwardChecking } from './forwardChecking.js'

export function applyConstraintPropagation(domains, variableId, value, assignment, problem) {
  const afterForwardChecking = applyForwardChecking(domains, variableId, value, assignment, problem)
  return applyAC3(afterForwardChecking, { ...assignment, [variableId]: value }, problem)
}
