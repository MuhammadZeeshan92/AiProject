import { filterDomain } from './cspHelpers.js'

export function applyForwardChecking(domains, assignedVariableId, assignedValue, assignment, problem) {
  const prunedDomains = Object.fromEntries(
    Object.entries(domains).map(([variableId, domain]) => [variableId, [...domain]]),
  )

  const nextAssignment = { ...assignment, [assignedVariableId]: assignedValue }

  for (const neighborId of problem.graph.get(assignedVariableId) || []) {
    if (nextAssignment[neighborId]) {
      continue
    }

    prunedDomains[neighborId] = filterDomain(neighborId, prunedDomains[neighborId], nextAssignment, problem)
  }

  return prunedDomains
}
