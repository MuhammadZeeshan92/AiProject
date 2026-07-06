import { isValueCompatible } from './cspHelpers.js'

function revise(domains, xi, xj, assignment, problem) {
  let revised = false
  const revisedDomain = []
  const currentDomain = domains[xi] || []
  const neighborDomain = domains[xj] || []

  for (const value of currentDomain) {
    const hasSupport = neighborDomain.some((neighborValue) =>
      !problem.graph.get(xi)?.has(xj)
        ? true
        : isValueCompatible(
          xi,
          value,
          {
            ...assignment,
            [xj]: neighborValue,
          },
          problem,
        )
    )

    if (hasSupport) {
      revisedDomain.push(value)
    } else {
      revised = true
    }
  }

  domains[xi] = revisedDomain
  return revised
}

export function applyAC3(domains, assignment, problem) {
  const prunedDomains = Object.fromEntries(
    Object.entries(domains).map(([variableId, domain]) => [variableId, [...domain]]),
  )

  const queue = []

  for (const [variableId, neighbors] of problem.graph.entries()) {
    for (const neighborId of neighbors) {
      if (variableId !== neighborId) {
        queue.push([variableId, neighborId])
      }
    }
  }

  while (queue.length > 0) {
    const [xi, xj] = queue.shift()
    if (!revise(prunedDomains, xi, xj, assignment, problem)) {
      continue
    }

    if ((prunedDomains[xi] || []).length === 0) {
      return prunedDomains
    }

    for (const neighborId of problem.graph.get(xi) || []) {
      if (neighborId !== xj) {
        queue.push([neighborId, xi])
      }
    }
  }

  return prunedDomains
}
