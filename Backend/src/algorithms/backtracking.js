import { applyAC3 } from './ac3.js'
import { applyConstraintPropagation } from './constraintPropagation.js'
import { applyForwardChecking } from './forwardChecking.js'
import { chooseHighestDegreeVariable } from './degreeHeuristic.js'
import { chooseMostRestrictedVariable } from './mrv.js'
import { orderValuesByLeastConstrainingValue } from './lcv.js'
import { cloneDomains, cloneAssignment, isCompleteAssignment, isValueCompatible } from './cspHelpers.js'

function chooseVariable(problem, domains, assignment, options) {
  const unassignedVariables = problem.variables.map((variable) => variable.id).filter((variableId) => !assignment[variableId])

  if (unassignedVariables.length === 0) {
    return null
  }

  if (options.useMRV) {
    const mrvChoice = chooseMostRestrictedVariable(problem, domains, assignment)
    if (options.useDegree && mrvChoice) {
      const mrvDomainSize = domains[mrvChoice]?.length ?? 0
      const tiedVariables = unassignedVariables.filter((variableId) => (domains[variableId]?.length ?? 0) === mrvDomainSize)
      if (tiedVariables.length > 1) {
        return chooseHighestDegreeVariable(problem, domains, assignment, tiedVariables)
      }
    }

    return mrvChoice || chooseHighestDegreeVariable(problem, domains, assignment)
  }

  if (options.useDegree) {
    return chooseHighestDegreeVariable(problem, domains, assignment)
  }

  return unassignedVariables[0]
}

function orderDomainValues(variableId, domains, assignment, problem, options) {
  const domain = domains[variableId] || []
  if (!options.useLCV) {
    return domain
  }

  return orderValuesByLeastConstrainingValue(variableId, domain, domains, assignment, problem)
}

function propagateDomains(problem, domains, variableId, value, assignment, options) {
  if (options.usePropagation) {
    return applyConstraintPropagation(domains, variableId, value, assignment, problem)
  }

  if (options.useAC3) {
    return applyAC3(domains, { ...assignment, [variableId]: value }, problem)
  }

  if (options.useForwardChecking) {
    return applyForwardChecking(domains, variableId, value, assignment, problem)
  }

  return domains
}

function hasEmptyDomain(problem, domains, assignment) {
  return problem.variables.some((variable) => !assignment[variable.id] && (domains[variable.id] || []).length === 0)
}

function recurse(problem, domains, assignment, options, metrics, depth) {
  metrics.nodesExplored += 1
  metrics.maximumSearchDepth = Math.max(metrics.maximumSearchDepth, depth)

  if (isCompleteAssignment(problem, assignment)) {
    return assignment
  }

  const variableId = chooseVariable(problem, domains, assignment, options)
  if (!variableId) {
    return null
  }

  const orderedValues = orderDomainValues(variableId, domains, assignment, problem, options)

  for (const candidate of orderedValues) {
    metrics.assignmentsAttempted += 1
    metrics.constraintChecks += 1

    if (!isValueCompatible(variableId, candidate, assignment, problem)) {
      metrics.failedAssignments += 1
      continue
    }

    const nextAssignment = cloneAssignment(assignment)
    nextAssignment[variableId] = candidate
    metrics.successfulAssignments += 1

    const nextDomains = propagateDomains(problem, cloneDomains(domains), variableId, candidate, assignment, options)
    if (hasEmptyDomain(problem, nextDomains, nextAssignment)) {
      metrics.backtracks += 1
      metrics.failedAssignments += 1
      continue
    }

    const result = recurse(problem, nextDomains, nextAssignment, options, metrics, depth + 1)
    if (result) {
      return result
    }
  }

  metrics.backtracks += 1
  return null
}

export function solveByBacktracking(problem, options, metrics) {
  const initialDomains = cloneDomains(problem.domains)
  return recurse(problem, initialDomains, {}, options, metrics, 0)
}
