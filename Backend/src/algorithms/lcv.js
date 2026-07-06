import { countConflicts } from './cspHelpers.js'

export function orderValuesByLeastConstrainingValue(
  variableId,
  domain,
  domains,
  assignment,
  problem,
) {
  return [...domain].sort((a, b) => {
    const scoreA = countConflicts(
      variableId,
      a,
      domains,
      assignment,
      problem,
    )

    const scoreB = countConflicts(
      variableId,
      b,
      domains,
      assignment,
      problem,
    )

    if (scoreA !== scoreB) {
      return scoreA - scoreB
    }

    if (a.date !== b.date) {
      return a.date.localeCompare(b.date)
    }

    return a.timeSlot.start.localeCompare(b.timeSlot.start)
  })
}