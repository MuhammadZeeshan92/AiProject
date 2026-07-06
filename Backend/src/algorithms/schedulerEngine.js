import { validateCompleteAssignment } from './constraints.js'
import { buildSchedulingProblem } from './problemBuilder.js'
import { createInitialStatistics, finalizeStatistics } from './statistics.js'
import { solveByBacktracking } from './backtracking.js'
import { applyAC3 } from './ac3.js'

const strategyMap = {
  backtracking: { useMRV: false, useDegree: false, useLCV: false, useForwardChecking: false, useAC3: false, usePropagation: false },
  'forward-checking': { useMRV: false, useDegree: false, useLCV: false, useForwardChecking: true, useAC3: false, usePropagation: false },
  mrv: { useMRV: true, useDegree: false, useLCV: false, useForwardChecking: false, useAC3: false, usePropagation: false },
  'degree-heuristic': { useMRV: true, useDegree: true, useLCV: false, useForwardChecking: false, useAC3: false, usePropagation: false },
  lcv: { useMRV: true, useDegree: true, useLCV: true, useForwardChecking: false, useAC3: false, usePropagation: false },
  ac3: { useMRV: true, useDegree: true, useLCV: false, useForwardChecking: false, useAC3: true, usePropagation: false },
  'constraint-propagation': { useMRV: true, useDegree: true, useLCV: true, useForwardChecking: true, useAC3: true, usePropagation: true },
}

function normalizeStrategy(algorithm) {
  return strategyMap[algorithm] || strategyMap.backtracking
}

function preprocessDomains(problem, strategy) {
  if (!strategy.useAC3) {
    return problem.domains
  }

  return applyAC3(problem.domains, {}, problem)
}

function formatScheduleAssignment(variableId, candidate) {
  return {
    id: `sched-${variableId}`,
    variableId,
    patient: candidate.patient,
    surgeon: candidate.surgeon,
    room: candidate.room,
    surgery: candidate.surgery,
    equipment: candidate.equipment,
    date: candidate.date,
    timeSlot: candidate.timeSlot,
    algorithm: candidate.algorithm,
    status: 'scheduled',
    notes: [
      'No surgeon overlap detected for the requested slot.',
      'Room assignment matches duration and priority constraints.',
      'Equipment allocation satisfies the surgical requirements.',
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function validateSolution(problem, assignment) {
  return validateCompleteAssignment(assignment, problem.context.existingSchedules)
}

export function runSchedulerEngine(payload) {
  const startedAt = performance.now()
  const problem = buildSchedulingProblem(payload)
  const strategy = normalizeStrategy(payload.algorithm)
  const metrics = createInitialStatistics(payload.algorithm || 'backtracking')
  const preparedProblem = {
    ...problem,
    domains: preprocessDomains(problem, strategy),
  }

  const assignment = solveByBacktracking(preparedProblem, strategy, metrics)

  if (!assignment || !validateSolution(problem, assignment)) {
    const error = new Error('Unable to find a valid surgery schedule')
    error.statusCode = 422
    error.errors = ['No valid allocation found for the provided constraints.']
    throw error
  }

  const executionTime = performance.now() - startedAt
  const schedule = Object.entries(assignment).map(([variableId, candidate]) => formatScheduleAssignment(variableId, candidate))
  const statistics = finalizeStatistics(metrics, assignment, problem, Number(executionTime.toFixed(2)))

  return {
    schedule,
    statistics,
  }
}
