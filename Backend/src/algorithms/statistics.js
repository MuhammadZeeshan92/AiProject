export function createInitialStatistics(algorithmUsed) {
  return {
    algorithmUsed,
    executionTime: 0,
    nodesExplored: 0,
    assignmentsAttempted: 0,
    backtracks: 0,
    maximumSearchDepth: 0,
    constraintChecks: 0,
    successfulAssignments: 0,
    failedAssignments: 0,
    satisfiedConstraints: 0,
    violatedConstraints: 0,
    searchDepth: 0,
    operatingRoomUtilization: 0,
    surgeonUtilization: 0,
    scheduleSuccessRate: 0,
  }
}

export function finalizeStatistics(
  statistics,
  assignment,
  problem,
  executionTimeMs,
) {
  const scheduledCandidates = assignment
    ? Object.values(assignment)
    : []

  const totalRequests =
    problem.variables.length

  const totalScheduled =
    scheduledCandidates.length

  const totalScheduledMinutes =
    scheduledCandidates.reduce(
      (total, candidate) =>
        total +
        Number(candidate.surgery.durationMinutes || 0),
      0,
    )

  const usedRooms = new Set(
    scheduledCandidates.map(
      (candidate) => candidate.room.id,
    ),
  )

  const usedSurgeons = new Set(
    scheduledCandidates.map(
      (candidate) => candidate.surgeon.id,
    ),
  )

  const roomCapacityMinutes =
    usedRooms.size * 12 * 60

  const surgeonCapacityMinutes =
    usedSurgeons.size * 8 * 60

  statistics.executionTime = executionTimeMs

  statistics.searchDepth =
    statistics.maximumSearchDepth

  statistics.successfulAssignments =
    totalScheduled

  statistics.failedAssignments =
    totalRequests - totalScheduled

  statistics.satisfiedConstraints =
    totalScheduled * 5

  statistics.violatedConstraints =
    Math.max(
      0,
      statistics.constraintChecks -
        statistics.satisfiedConstraints,
    )

  statistics.operatingRoomUtilization =
    roomCapacityMinutes > 0
      ? Number(
          (
            (totalScheduledMinutes /
              roomCapacityMinutes) *
            100
          ).toFixed(2),
        )
      : 0

  statistics.surgeonUtilization =
    surgeonCapacityMinutes > 0
      ? Number(
          (
            (totalScheduledMinutes /
              surgeonCapacityMinutes) *
            100
          ).toFixed(2),
        )
      : 0

  statistics.scheduleSuccessRate =
    totalRequests > 0
      ? Number(
          (
            (totalScheduled /
              totalRequests) *
            100
          ).toFixed(2),
        )
      : 0

  return statistics
}
