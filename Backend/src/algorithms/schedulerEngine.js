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
  let score = 100

  if (candidate.surgery.priority === 'Emergency') {
    score += 20
  }

  if (candidate.timeSlot.start < '10:00') {
    score += 10
  }

  score += candidate.equipment.length * 2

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

    validation: {
      surgeonAvailable: true,
      roomAvailable: true,
      equipmentAvailable: true,
      workingHours: true,
      timeConflict: false,
    },

    score,

    notes: [
      'No surgeon overlap detected.',
      'Operating room is available.',
      'Equipment requirements satisfied.',
      'Working-hour constraints satisfied.',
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

  const schedulableProblem = {
    ...preparedProblem,
    variables: preparedProblem.variables.filter(
      (v) => (preparedProblem.domains[v.id] || []).length > 0,
    ),
  }

  const assignment = solveByBacktracking(
    schedulableProblem,
    strategy,
    metrics,
  )

  if (
    assignment &&
    !validateSolution(problem, assignment)
  ) {
    const error = new Error('Generated schedule is invalid')
    error.statusCode = 422
    error.errors = ['Constraint validation failed.']
    throw error
  }
  const executionTime = performance.now() - startedAt
  const schedule = assignment
    ? Object.entries(assignment).map(([variableId, candidate]) => formatScheduleAssignment(variableId, candidate)) : []
const statistics = finalizeStatistics(
  metrics,
  assignment,
  schedulableProblem,
  Number(executionTime.toFixed(2)),
)

  return {
  schedule,

  unschedulable:
    preparedProblem.unschedulable.map((v) => ({
      patient: v.request.patientName,
      surgery: v.request.surgeryType,
      reason: 'No feasible assignment found.',
    })),

  statistics,
}
}
