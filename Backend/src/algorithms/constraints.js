import { overlaps, parseTimeToMinutes } from '../utils/timeUtils.js'

export function hasDoctorAvailability(doctor) {
  return Boolean(doctor && doctor.availability)
}

export function hasRoomAvailability(room) {
  return Boolean(room && room.availability)
}

export function respectsSpecialization(doctor, surgery) {
  return Boolean(doctor && surgery && doctor.specialization === surgery.requiredSpecialization)
}

export function respectsDoctorWorkingHours(doctor, timeSlot) {
  if (!doctor || !timeSlot) {
    return false
  }

  return parseTimeToMinutes(timeSlot.start) >= parseTimeToMinutes(doctor.workingHours.start) && parseTimeToMinutes(timeSlot.end) <= parseTimeToMinutes(doctor.workingHours.end)
}

export function respectsRoomWorkingHours(room, timeSlot) {
  if (!room || !timeSlot) {
    return false
  }

  return parseTimeToMinutes(timeSlot.start) >= parseTimeToMinutes(room.workingHours.start) && parseTimeToMinutes(timeSlot.end) <= parseTimeToMinutes(room.workingHours.end)
}

export function respectsSurgeryDuration(timeSlot, surgery) {
  if (!timeSlot || !surgery) {
    return false
  }

  return parseTimeToMinutes(timeSlot.end) - parseTimeToMinutes(timeSlot.start) >= Number(surgery.durationMinutes || 0)
}

export function hasRequiredEquipment(room, requiredEquipment = []) {
  if (!room) {
    return false
  }

  return requiredEquipment.every((item) => room.equipment.includes(item))
}

export function hasNoOverlap(candidate, existingSchedules = []) {
  if (!candidate) {
    return false
  }

  return !existingSchedules.some((schedule) => {
    return schedule.date === candidate.date && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, candidate.timeSlot.start, candidate.timeSlot.end)
  })
}

export function hasNoDoctorConflict(candidate, existingSchedules = []) {
  return !existingSchedules.some((schedule) => {
    return schedule.date === candidate.date && schedule.surgeon.id === candidate.surgeon.id && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, candidate.timeSlot.start, candidate.timeSlot.end)
  })
}

export function hasNoRoomConflict(candidate, existingSchedules = []) {
  return !existingSchedules.some((schedule) => {
    return schedule.date === candidate.date && schedule.room.id === candidate.room.id && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, candidate.timeSlot.start, candidate.timeSlot.end)
  })
}

export function hasNoEquipmentConflict(candidate, existingSchedules = []) {
  return !existingSchedules.some((schedule) => {
    if (schedule.date !== candidate.date || schedule.room.id !== candidate.room.id) {
      return false
    }

    const sharedEquipment = schedule.equipment.some((item) => candidate.equipment.includes(item))
    return sharedEquipment && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, candidate.timeSlot.start, candidate.timeSlot.end)
  })
}

export function candidateSatisfiesHardConstraints(candidate, existingSchedules = []) {
  return [
    hasDoctorAvailability(candidate.surgeon),
    hasRoomAvailability(candidate.room),
    respectsSpecialization(candidate.surgeon, candidate.surgery),
    respectsDoctorWorkingHours(candidate.surgeon, candidate.timeSlot),
    respectsRoomWorkingHours(candidate.room, candidate.timeSlot),
    respectsSurgeryDuration(candidate.timeSlot, candidate.surgery),
    hasRequiredEquipment(candidate.room, candidate.equipment),
    hasNoOverlap(candidate, existingSchedules),
    hasNoDoctorConflict(candidate, existingSchedules),
    hasNoRoomConflict(candidate, existingSchedules),
    hasNoEquipmentConflict(candidate, existingSchedules),
  ].every(Boolean)
}

export function candidateConflicts(firstCandidate, secondCandidate) {
  if (!firstCandidate || !secondCandidate) {
    return false
  }

  if (firstCandidate.date !== secondCandidate.date) {
    return false
  }

  return (
    firstCandidate.surgeon.id === secondCandidate.surgeon.id ||
    firstCandidate.room.id === secondCandidate.room.id ||
    firstCandidate.equipment.some((item) => secondCandidate.equipment.includes(item))
  ) && overlaps(firstCandidate.timeSlot.start, firstCandidate.timeSlot.end, secondCandidate.timeSlot.start, secondCandidate.timeSlot.end)
}

export function validateCompleteAssignment(assignment, existingSchedules = []) {
  const candidates = Object.values(assignment)
  for (let index = 0; index < candidates.length; index += 1) {
    const candidate = candidates[index]
    if (!candidateSatisfiesHardConstraints(candidate, existingSchedules)) {
      return false
    }

    for (let nextIndex = index + 1; nextIndex < candidates.length; nextIndex += 1) {
      if (candidateConflicts(candidate, candidates[nextIndex])) {
        return false
      }
    }
  }

  return true
}
