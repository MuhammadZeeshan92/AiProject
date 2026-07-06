import { overlaps } from '../utils/timeUtils.js'

export function validateSpecializationMatch(doctor, surgery) {
  return Boolean(doctor && surgery && doctor.specialization === surgery.requiredSpecialization)
}

export function validateDurationFits(room, surgery, timeSlot) {
  if (!room || !surgery || !timeSlot) {
    return false
  }

  const roomStart = room.workingHours.start
  const roomEnd = room.workingHours.end

  return timeSlot.start >= roomStart && timeSlot.end <= roomEnd && overlaps(timeSlot.start, timeSlot.end, roomStart, roomEnd)
}

export function validateDoctorWorkingHours(doctor, timeSlot) {
  if (!doctor || !timeSlot) {
    return false
  }

  return timeSlot.start >= doctor.workingHours.start && timeSlot.end <= doctor.workingHours.end
}

export function validatePriorityRules(surgery) {
  return Boolean(surgery && surgery.priority)
}

export function validateNoResourceConflicts(candidate, existingSchedules = []) {
  if (!candidate) {
    return false
  }

  return !existingSchedules.some((schedule) => {
    return schedule.date === candidate.date && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, candidate.timeSlot.start, candidate.timeSlot.end)
  })
}

export function getConstraintErrors(candidate, existingSchedules = []) {
  const errors = []

  if (!validatePriorityRules(candidate.surgery)) errors.push('Priority rule validation failed.')
  if (!validateSpecializationMatch(candidate.surgeon, candidate.surgery)) errors.push('Surgeon specialization must match surgery type.')
  if (!validateDoctorWorkingHours(candidate.surgeon, candidate.timeSlot)) errors.push('Surgeon working hours do not allow the selected slot.')
  if (!validateDurationFits(candidate.room, candidate.surgery, candidate.timeSlot)) errors.push('Surgery duration does not fit inside the room schedule.')
  if (!validateNoResourceConflicts(candidate, existingSchedules)) errors.push('A selected resource is already booked for that slot.')

  return errors
}
