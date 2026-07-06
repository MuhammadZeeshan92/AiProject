import { candidateConflicts } from './constraints.js'

export function cloneDomains(domains) {
  return Object.fromEntries(
    Object.entries(domains).map(([variableId, domain]) => [variableId, [...domain]]),
  )
}

export function cloneAssignment(assignment) {
  return { ...assignment }
}

export function getUnassignedVariables(problem, assignment) {
  return problem.variables.map((variable) => variable.id).filter((variableId) => !assignment[variableId])
}

export function isCompleteAssignment(problem, assignment) {
  return problem.variables.every((variable) => Boolean(assignment[variable.id]))
}

export function isValueCompatible(variableId, candidate, assignment, problem) {
  return Object.entries(assignment).every(([assignedVariableId, assignedCandidate]) => {
    if (assignedVariableId === variableId) {
      return true
    }

    if (!problem.graph.get(variableId)?.has(assignedVariableId)) {
      return true
    }

    return !candidateConflicts(candidate, assignedCandidate)
  })
}

export function countConflicts(variableId, candidate, domains, assignment, problem) {
  return problem.variables.reduce((conflictCount, variable) => {
    if (variable.id === variableId || assignment[variable.id]) {
      return conflictCount
    }

    const neighbors = problem.graph.get(variableId) || new Set()
    if (!neighbors.has(variable.id)) {
      return conflictCount
    }

    const values = domains[variable.id] || []
    const incompatibleValues = values.filter((value) => !isValueCompatible(variable.id, value, { ...assignment, [variableId]: candidate }, problem))
    return conflictCount + incompatibleValues.length
  }, 0)
}

export function filterDomain(variableId, domain, assignment, problem) {
  return domain.filter((candidate) => isValueCompatible(variableId, candidate, assignment, problem))
}
