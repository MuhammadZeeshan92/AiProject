import { getUnassignedVariables } from './cspHelpers.js'
import { chooseHighestDegreeVariable } from './degreeHeuristic.js'

export function chooseMostRestrictedVariable(problem, domains, assignment) {
  const variables = getUnassignedVariables(problem, assignment)

  if (variables.length === 0) {
    return null
  }

  return variables.reduce((best, current) => {
    const bestSize = domains[best]?.length ?? Infinity
    const currentSize = domains[current]?.length ?? Infinity

    if (currentSize < bestSize) {
      return current
    }

    if (currentSize > bestSize) {
      return best
    }

    const bestDegree = problem.graph.get(best)?.size ?? 0
    const currentDegree = problem.graph.get(current)?.size ?? 0

    if (currentDegree > bestDegree) {
      return current
    }

    return best
  })
}