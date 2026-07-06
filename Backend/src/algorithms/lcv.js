import { countConflicts } from './cspHelpers.js'

export function orderValuesByLeastConstrainingValue(variableId, domain, domains, assignment, problem) {
  return [...domain].sort((firstCandidate, secondCandidate) => {
    const firstScore = countConflicts(variableId, firstCandidate, domains, assignment, problem)
    const secondScore = countConflicts(variableId, secondCandidate, domains, assignment, problem)

    if (firstScore !== secondScore) {
      return firstScore - secondScore
    }

    return String(firstCandidate.timeSlot?.start || firstCandidate.surgery?.type || firstCandidate.id).localeCompare(String(secondCandidate.timeSlot?.start || secondCandidate.surgery?.type || secondCandidate.id))
  })
}
