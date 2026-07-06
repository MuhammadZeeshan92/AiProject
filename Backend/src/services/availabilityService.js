import { schedules } from '../data/index.js'
import { validateDoctorAvailability, validateEquipmentAvailability, validateRoomAvailability } from '../validators/availabilityValidator.js'

export function isDoctorAvailable(doctor, date, timeSlot) {
  return validateDoctorAvailability(doctor, date, timeSlot, schedules)
}

export function isRoomAvailable(room, date, timeSlot) {
  return validateRoomAvailability(room, date, timeSlot, schedules)
}

export function isEquipmentAssignable(room, requiredEquipment) {
  return validateEquipmentAvailability(room, requiredEquipment, schedules)
}
