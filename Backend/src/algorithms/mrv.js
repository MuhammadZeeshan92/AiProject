import { getUnassignedVariables } from './cspHelpers.js'
import { chooseHighestDegreeVariable } from './degreeHeuristic.js'

export function chooseMostRestrictedVariable(problem, domains, assignment) {
  const variables = getUnassignedVariables(problem, assignment)

  if (variables.length === 0) {
    return null
  }

  const ranked = [...variables].sort((first, second) => {
    const firstSize = domains[first]?.length ?? 0
    const secondSize = domains[second]?.length ?? 0

    if (firstSize !== secondSize) {
      return firstSize - secondSize
    }

    return first.localeCompare(second)
  })

  if (ranked.length > 1) {
    const bestSize = domains[ranked[0]]?.length ?? 0
    const tied = ranked.filter((variable) => (domains[variable]?.length ?? 0) === bestSize)
    if (tied.length > 1) {
      return chooseHighestDegreeVariable(problem, domains, assignment, tied)
    }
  }

  return ranked[0] || null
}
