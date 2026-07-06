import { filterDomain } from './cspHelpers.js'

export function applyForwardChecking(
  domains,
  assignedVariableId,
  assignedValue,
  assignment,
  problem,
) {
  const nextAssignment = {
    ...assignment,
    [assignedVariableId]: assignedValue,
  }

  const nextDomains = {}

  for (const [variableId, domain] of Object.entries(domains)) {
    // Keep assigned variable unchanged
    if (variableId === assignedVariableId) {
      nextDomains[variableId] = [assignedValue]
      continue
    }

    // Already assigned variables stay unchanged
    if (nextAssignment[variableId]) {
      nextDomains[variableId] = [...domain]
      continue
    }

    // Only prune neighboring variables
    if (problem.graph.get(assignedVariableId)?.has(variableId)) {
      nextDomains[variableId] = filterDomain(
        variableId,
        domain,
        nextAssignment,
        problem,
      )
    } else {
      nextDomains[variableId] = [...domain]
    }
  }

  return nextDomains
}