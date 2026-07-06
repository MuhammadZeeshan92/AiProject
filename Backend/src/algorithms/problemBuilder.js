import { doctors, operatingRooms, schedules, surgeries } from '../data/index.js'
import { normalizeDate, getNextBusinessDate } from '../utils/dateUtils.js'
import { addMinutesToTime, createTimeSlots, parseTimeToMinutes } from '../utils/timeUtils.js'
import { candidateSatisfiesHardConstraints, candidateConflicts } from './constraints.js'

function resolveSurgeryDefinition(request) {
  const catalogEntry = surgeries.find((entry) => entry.type === request.surgeryType)

  if (catalogEntry) {
    return catalogEntry
  }

  const requiredEquipment = Array.isArray(request.equipment) ? request.equipment : []

  return {
    id: request.surgeryId || `custom-${request.surgeryType}`,
    type: request.surgeryType,
    durationMinutes: Number(request.estimatedDuration) || 90,
    requiredSpecialization: request.requiredSpecialization || 'General Surgery',
    requiredEquipment,
    priority: request.priority || 'Routine',
  }
}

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
      estimatedDuration: request.estimatedDuration || payload.estimatedDuration,
      priority: request.priority || payload.priority || 'Routine',
      preferredDate: request.preferredDate || payload.preferredDate,
      preferredTime: request.preferredTime || payload.preferredTime,
      algorithm: request.algorithm || payload.algorithm || 'backtracking',
    }))
  }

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
      estimatedDuration: payload.estimatedDuration,
      priority: payload.priority || 'Routine',
      preferredDate: payload.preferredDate,
      preferredTime: payload.preferredTime,
      algorithm: payload.algorithm || 'backtracking',
    },
  ]
}

function buildDoctorDomain(request, surgery) {
  return doctors.filter((doctor) => {
    if (!doctor.availability) {
      return false
    }

    if (request.surgeonId && doctor.id !== request.surgeonId) {
      return false
    }

    return doctor.specialization === surgery.requiredSpecialization
  })
}

function buildRoomDomain(request, surgery) {
  return operatingRooms.filter((room) => {
    if (!room.availability) {
      return false
    }

    if (request.roomId && room.id !== request.roomId) {
      return false
    }

    return surgery.requiredEquipment.every((item) => room.equipment.includes(item))
  })
}

function buildTimeSlotDomain(request, surgery, roomDomain, doctorDomain) {
  const preferredDate = normalizeDate(request.preferredDate) || getNextBusinessDate()
  const slots = []

  for (const room of roomDomain) {
    for (const doctor of doctorDomain) {
      const earliestStart = Math.max(parseTimeToMinutes(room.workingHours.start), parseTimeToMinutes(doctor.workingHours.start))
      const latestEnd = Math.min(parseTimeToMinutes(room.workingHours.end), parseTimeToMinutes(doctor.workingHours.end))
      if (latestEnd - earliestStart < Number(surgery.durationMinutes)) {
        continue
      }

      const intersectionStart = addMinutesToTime('00:00', earliestStart)
      const intersectionEnd = addMinutesToTime('00:00', latestEnd)
      const candidateSlots = createTimeSlots(intersectionStart, intersectionEnd, Number(surgery.durationMinutes), 30)
      candidateSlots.forEach((slot) => slots.push({ ...slot, date: preferredDate }))
    }
  }

  const uniqueSlots = Array.from(new Map(slots.map((slot) => [`${slot.date}-${slot.start}-${slot.end}`, slot])).values())

  if (request.preferredTime) {
    uniqueSlots.sort((first, second) => {
      const firstPriority = first.start === request.preferredTime ? -1 : 0
      const secondPriority = second.start === request.preferredTime ? -1 : 0
      return firstPriority - secondPriority || first.start.localeCompare(second.start)
    })
  }

  return uniqueSlots
}

function buildCandidatesForRequest(request, surgery, doctorDomain, roomDomain, timeSlotDomain) {
  const preferredDate = normalizeDate(request.preferredDate) || getNextBusinessDate()
  const candidates = []

  for (const surgeon of doctorDomain) {
    for (const room of roomDomain) {
      for (const timeSlot of timeSlotDomain) {
        const candidate = {
          surgery,
          patient: {
            id: request.patientId,
            name: request.patientName,
            medicalCondition: request.medicalCondition || surgery.type,
            priority: request.priority,
          },
          surgeon,
          room,
          timeSlot,
          date: preferredDate,
          equipment: [...surgery.requiredEquipment],
          algorithm: request.algorithm,
        }

        if (candidateSatisfiesHardConstraints(candidate, schedules)) {
          candidates.push(candidate)
        }
      }
    }
  }

  return candidates
}

function buildConstraintGraph(variables, domains) {
  const graph = new Map()

  variables.forEach((variable) => {
    graph.set(variable.id, new Set())
  })

  for (let index = 0; index < variables.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < variables.length; nextIndex += 1) {
      const firstId = variables[index].id
      const secondId = variables[nextIndex].id
      const firstDomain = domains[firstId] || []
      const secondDomain = domains[secondId] || []
      const hasPotentialConflict = firstDomain.some((firstCandidate) => secondDomain.some((secondCandidate) => candidateConflicts(firstCandidate, secondCandidate)))

      if (hasPotentialConflict) {
        graph.get(firstId).add(secondId)
        graph.get(secondId).add(firstId)
      }
    }
  }

  return graph
}

export function buildSchedulingProblem(payload) {
  const requests = normalizeRequests(payload)
  const variables = []
  const domains = {}

  requests.forEach((request, index) => {
    const surgery = resolveSurgeryDefinition(request)
    const doctorDomain = buildDoctorDomain(request, surgery)
    const roomDomain = buildRoomDomain(request, surgery)
    const timeSlotDomain = buildTimeSlotDomain(request, surgery, roomDomain, doctorDomain)
    const candidateDomain = buildCandidatesForRequest(request, surgery, doctorDomain, roomDomain, timeSlotDomain)
    const variableId = request.id || `surgery-${index + 1}`

    variables.push({
      id: variableId,
      request,
      surgery,
    })
    domains[variableId] = candidateDomain
  })

  const graph = buildConstraintGraph(variables, domains)

  return {
    variables,
    domains,
    graph,
    context: {
      existingSchedules: schedules,
      algorithm: payload.algorithm || 'backtracking',
      preferredDate: normalizeDate(payload.preferredDate) || getNextBusinessDate(),
    },
  }
}
