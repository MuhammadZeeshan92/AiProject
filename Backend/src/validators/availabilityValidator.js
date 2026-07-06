import { overlaps } from '../utils/timeUtils.js'

export function validateDoctorAvailability(doctor, date, timeSlot, existingSchedules = []) {
  if (!doctor || !doctor.availability) {
    return false
  }

  const doctorConflicts = existingSchedules.some((schedule) => {
    return schedule.surgeon.id === doctor.id && schedule.date === date && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, timeSlot.start, timeSlot.end)
  })

  return !doctorConflicts
}

export function validateRoomAvailability(room, date, timeSlot, existingSchedules = []) {
  if (!room || !room.availability) {
    return false
  }

  const roomConflicts = existingSchedules.some((schedule) => {
    return schedule.room.id === room.id && schedule.date === date && overlaps(schedule.timeSlot.start, schedule.timeSlot.end, timeSlot.start, timeSlot.end)
  })

  return !roomConflicts
}

export function validateEquipmentAvailability(room, requiredEquipment, existingSchedules = []) {
  if (!room) {
    return false
  }

  const roomEquipment = room.equipment || []
  const hasEquipment = requiredEquipment.every((item) => roomEquipment.includes(item))
  if (!hasEquipment) {
    return false
  }

  const equipmentBusy = existingSchedules.some((schedule) => {
    return schedule.room.id === room.id && requiredEquipment.some((item) => schedule.equipment.includes(item))
  })

  return !equipmentBusy
}
