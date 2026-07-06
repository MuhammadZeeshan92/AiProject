import { schedules as existingSchedulesStore } from '../data/index.js'
import { surgeries as surgeryCatalog } from '../data/index.js'
import { normalizeDate, getNextBusinessDate } from '../utils/dateUtils.js'
import { addMinutesToTime, createTimeSlots, parseTimeToMinutes } from '../utils/timeUtils.js'
import { candidateSatisfiesHardConstraints, candidateConflicts } from './constraints.js'

// ---------------------------------------------------------------------------
// Resolve surgery definition from payload catalog OR the built-in catalog
// ---------------------------------------------------------------------------
function resolveSurgeryDefinition(request, payloadSurgeries) {
  // Look inside payload surgery catalog (if one exists)
  const fromPayload =
    Array.isArray(payloadSurgeries) &&
    payloadSurgeries.find(
      (s) =>
        s.type === request.surgeryType ||
        s.surgeryType === request.surgeryType ||
        s.id === request.surgeryId,
    )

  if (fromPayload?.durationMinutes && fromPayload?.requiredEquipment) {
    return {
      id: fromPayload.id,
      type: fromPayload.type || fromPayload.surgeryType,
      durationMinutes: Number(fromPayload.durationMinutes),
      requiredSpecialization:
        fromPayload.requiredSpecialization || 'General Surgery',
      requiredEquipment: fromPayload.requiredEquipment,
      priority: fromPayload.priority || request.priority,
    }
  }

  // Built-in catalog
  const catalogEntry = surgeryCatalog.find(
    (entry) => entry.type === request.surgeryType,
  )

  if (catalogEntry) {
    return catalogEntry
  }

  // Build from request itself
  return {
    id: request.surgeryId || `custom-${request.patientId}`,
    type: request.surgeryType,
    durationMinutes: Number(request.estimatedDuration || 90),
    requiredSpecialization:
      request.requiredSpecialization || 'General Surgery',
    requiredEquipment: request.equipment || [],
    priority: request.priority || 'Routine',
  }
}

// ---------------------------------------------------------------------------
// Normalise the request list – supports both the new multi-surgery array
// format and the legacy single-surgery flat format.
// ---------------------------------------------------------------------------
function normalizeRequests(payload) {
  if (Array.isArray(payload.surgeries) && payload.surgeries.length > 0) {
    return payload.surgeries.map((request, index) => ({
      id: request.id || request.patientId || `surgery-${index + 1}`,
      patientId: request.patientId || payload.patientId || `patient-${index + 1}`,
      patientName: request.patientName || payload.patientName || `Patient ${index + 1}`,
      medicalCondition: request.medicalCondition || payload.medicalCondition || request.surgeryType,
      surgeonId: request.surgeonId || payload.surgeonId || '',
      roomId: request.roomId || payload.roomId || '',
      equipment: request.equipment || payload.equipment || [],
      surgeryType: request.surgeryType || payload.surgeryType,
      surgeryId: request.surgeryId || '',
      estimatedDuration: request.estimatedDuration || payload.estimatedDuration,
      requiredSpecialization: request.requiredSpecialization || payload.requiredSpecialization || '',
      priority: request.priority || payload.priority || 'Routine',
      preferredDate: request.preferredDate || payload.preferredDate,
      preferredTime: request.preferredTime || payload.preferredTime,
      algorithm: request.algorithm || payload.algorithm || 'backtracking',
    }))
  }

  // Legacy single-surgery format
  return [
    {
      id: payload.patientId || 'surgery-1',
      patientId: payload.patientId,
      patientName: payload.patientName,
      medicalCondition: payload.medicalCondition,
      surgeonId: payload.surgeonId || '',
      roomId: payload.roomId || '',
      equipment: payload.equipment || [],
      surgeryType: payload.surgeryType,
      surgeryId: '',
      estimatedDuration: payload.estimatedDuration,
      requiredSpecialization: payload.requiredSpecialization || '',
      priority: payload.priority || 'Routine',
      preferredDate: payload.preferredDate,
      preferredTime: payload.preferredTime,
      algorithm: payload.algorithm || 'backtracking',
    },
  ]
}

// ---------------------------------------------------------------------------
// Build domain helpers – now accept the doctor/room arrays from the payload
// ---------------------------------------------------------------------------
function buildDoctorDomain(request, surgery, doctorPool) {
  return doctorPool.filter((doctor) => {
    if (!doctor.availability) return false
    if (request.surgeonId && doctor.id !== request.surgeonId) return false
    return doctor.specialization === surgery.requiredSpecialization
  })
}

function buildRoomDomain(request, surgery, roomPool) {
  return roomPool.filter((room) => {
    if (!room.availability) return false
    if (request.roomId && room.id !== request.roomId) return false
    return surgery.requiredEquipment.every((item) => (room.equipment || []).includes(item))
  })
}

function buildTimeSlotDomain(request, surgery, roomDomain, doctorDomain) {
  const slots = []

  const firstDay =
    normalizeDate(request.preferredDate) || getNextBusinessDate()

  // Search across the next 7 days
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {

    const currentDate = new Date(firstDay)
    currentDate.setDate(currentDate.getDate() + dayOffset)

    const date =
      currentDate.toISOString().split('T')[0]

    for (const room of roomDomain) {
      for (const doctor of doctorDomain) {

        const earliestStart = Math.max(
          parseTimeToMinutes(room.workingHours.start),
          parseTimeToMinutes(doctor.workingHours.start),
        )

        const latestEnd = Math.min(
          parseTimeToMinutes(room.workingHours.end),
          parseTimeToMinutes(doctor.workingHours.end),
        )

        if (
          latestEnd - earliestStart <
          Number(surgery.durationMinutes)
        ) {
          continue
        }

        const intersectionStart = addMinutesToTime(
          '00:00',
          earliestStart,
        )

        const intersectionEnd = addMinutesToTime(
          '00:00',
          latestEnd,
        )

        const candidateSlots = createTimeSlots(
          intersectionStart,
          intersectionEnd,
          Number(surgery.durationMinutes),
          30,
        )

        candidateSlots.forEach((slot) => {
          slots.push({
            ...slot,
            date,
          })
        })
      }
    }
  }

  return slots
}

function buildCandidatesForRequest(
  request,
  surgery,
  doctorDomain,
  roomDomain,
  timeSlotDomain,
  existingSchedules,
) {
  const candidates = []

  for (const surgeon of doctorDomain) {
    for (const room of roomDomain) {
      for (const slot of timeSlotDomain) {

        const candidate = {
          surgery,

          patient: {
            id: request.patientId,
            name: request.patientName,
            medicalCondition:
              request.medicalCondition || surgery.type,
            priority: request.priority,
          },

          surgeon,
          room,

          date: slot.date,
          timeSlot: {
            start: slot.start,
            end: slot.end,
          },

          equipment: [...surgery.requiredEquipment],

          algorithm: request.algorithm,
        }

        if (
          candidateSatisfiesHardConstraints(
            candidate,
            existingSchedules,
          )
        ) {
          candidates.push(candidate)
        }
      }
    }
  }

  return candidates
}

// ---------------------------------------------------------------------------
// Constraint graph
// ---------------------------------------------------------------------------
function buildConstraintGraph(variables, domains) {
  const graph = new Map()
  variables.forEach((v) => graph.set(v.id, new Set()))

  for (let i = 0; i < variables.length; i += 1) {
    for (let j = i + 1; j < variables.length; j += 1) {
      const firstId = variables[i].id
      const secondId = variables[j].id
      const firstDomain = domains[firstId] || []
      const secondDomain = domains[secondId] || []

      const hasPotentialConflict = firstDomain.some((fc) => secondDomain.some((sc) => candidateConflicts(fc, sc)))

      if (hasPotentialConflict) {
        graph.get(firstId).add(secondId)
        graph.get(secondId).add(firstId)
      }
    }
  }

  return graph
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------
export function buildSchedulingProblem(payload) {
  // Prefer payload-supplied collections; fall back to empty arrays
  // (seed data is NOT used here anymore so that the engine is purely dynamic)
  const doctorPool = Array.isArray(payload.doctors) && payload.doctors.length > 0
    ? payload.doctors
    : []

  const roomPool = Array.isArray(payload.rooms) && payload.rooms.length > 0
    ? payload.rooms
    : []

  const payloadSurgeries = Array.isArray(payload.surgeries) ? payload.surgeries : []

  // Existing scheduled surgeries that must not conflict
  const existingSchedules =
    Array.isArray(payload.existingSchedules) ? payload.existingSchedules : existingSchedulesStore

  const requests = normalizeRequests(payload)
  const variables = []
  const domains = {}
  const unschedulable = []

  // Sort requests by priority so Emergency surgeries become variables first
  // (helps MRV pick the most constrained variable early)
  const priorityOrder = {
    Emergency: 0,
    Urgent: 1,
    High: 2,
    Medium: 3,
    Low: 4,
    Routine: 5,
  }
  requests.sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2))

  requests.forEach((request, index) => {
    const surgery = resolveSurgeryDefinition(request, payloadSurgeries)
    const doctorDomain = buildDoctorDomain(request, surgery, doctorPool)
    const roomDomain = buildRoomDomain(request, surgery, roomPool)
    const timeSlotDomain = buildTimeSlotDomain(request, surgery, roomDomain, doctorDomain)
    const candidateDomain = buildCandidatesForRequest(
      request,
      surgery,
      doctorDomain,
      roomDomain,
      timeSlotDomain,
      existingSchedules,
    )
    const variableId = request.id || `surgery-${index + 1}`

    if (candidateDomain.length === 0) {
      unschedulable.push({
        patient: request.patientName,
        surgery: request.surgeryType,
        reason: 'No valid doctor, room or time slot found.',
      })
    } else {
      variables.push({
        id: variableId,
        request,
        surgery,
      })

      domains[variableId] = candidateDomain
    }
  })

  const graph = buildConstraintGraph(variables, domains)

  return {
    variables,
    domains,
    graph,
    unschedulable: variables.filter(
      (v) => (domains[v.id] || []).length === 0,
    ),

    context: {
      existingSchedules,
      algorithm: payload.algorithm || 'backtracking',
      preferredDate: normalizeDate(payload.preferredDate) || getNextBusinessDate(),
    },
  }
}
