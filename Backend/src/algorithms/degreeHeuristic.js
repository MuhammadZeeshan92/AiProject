import { getUnassignedVariables } from './cspHelpers.js'

export function chooseHighestDegreeVariable(problem, domains, assignment, candidateVariables = null) {
  const variables = candidateVariables || getUnassignedVariables(problem, assignment)

  if (variables.length === 0) {
    return null
  }

  const ranked = [...variables].sort((first, second) => {
    const firstDegree = problem.graph.get(first)?.size || 0
    const secondDegree = problem.graph.get(second)?.size || 0

    if (firstDegree !== secondDegree) {
      return secondDegree - firstDegree
    }

    const firstDomainSize = domains[first]?.length ?? 0
    const secondDomainSize = domains[second]?.length ?? 0
    if (firstDomainSize !== secondDomainSize) {
      return firstDomainSize - secondDomainSize
    }

    return first.localeCompare(second)
  })

  return ranked[0] || null
}
