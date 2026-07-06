import { schedules } from '../data/index.js'
import { generateId } from '../utils/idGenerator.js'
import { mergeSchedule, sortSchedulesByDateAndTime } from '../utils/scheduleUtils.js'
import { validateScheduleInput, validateUpdateInput } from '../validators/inputValidator.js'
import { runSchedulerEngine } from '../algorithms/schedulerEngine.js'

export function getAllSchedules() {
  return sortSchedulesByDateAndTime(schedules)
}

export function generateSchedule(payload) {
  const validationErrors = validateScheduleInput(payload)
  if (validationErrors.length > 0) {
    const error = new Error('Validation failed')
    error.statusCode = 400
    error.errors = validationErrors
    throw error
  }

  const result = runSchedulerEngine(payload)

  // Build a persisted record for every scheduled surgery and store them all
  const savedSchedules = result.schedule.map((s) => {
    const record = {
      id: generateId('sched'),
      patient: s.patient,
      surgeon: s.surgeon,
      room: s.room,
      surgery: s.surgery,
      equipment: s.equipment,
      date: s.date,
      timeSlot: s.timeSlot,
      algorithm: s.algorithm,
      status: 'scheduled',
      notes: s.notes || [],
      validation: s.validation || {},
      score: s.score || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    schedules.push(record)
    return record
  })

  return {
  schedules: savedSchedules,
  schedule: savedSchedules[0] || null,
  unschedulable: result.unschedulable,
  statistics: result.statistics,
}
}

export function updateSchedule(id, payload) {
  const validationErrors = validateUpdateInput(payload)
  if (validationErrors.length > 0) {
    const error = new Error('Validation failed')
    error.statusCode = 400
    error.errors = validationErrors
    throw error
  }

  const existingSchedule = schedules.find((schedule) => schedule.id === id)
  if (!existingSchedule) {
    const error = new Error('Schedule not found')
    error.statusCode = 404
    throw error
  }

  const mergedPayload = {
    patientName: payload.patientName || existingSchedule.patient.name,
    patientId: payload.patientId || existingSchedule.patient.id,
    surgeonId: payload.surgeonId || existingSchedule.surgeon.id,
    roomId: payload.roomId || existingSchedule.room.id,
    equipment: payload.equipment || existingSchedule.equipment,
    surgeryType: payload.surgeryType || existingSchedule.surgery.type,
    priority: payload.priority || existingSchedule.surgery.priority,
    algorithm: payload.algorithm || existingSchedule.algorithm,
    preferredDate: payload.preferredDate || existingSchedule.date,
    preferredTime: payload.preferredTime || existingSchedule.timeSlot.start,
  }

  const replacement = runSchedulerEngine(mergedPayload)
  const updatedCandidate = replacement.schedule[0] || null
  const updatedSchedule = mergeSchedule(existingSchedule, {
    patient: updatedCandidate?.patient,
    surgeon: updatedCandidate?.surgeon,
    room: updatedCandidate?.room,
    surgery: updatedCandidate?.surgery,
    equipment: updatedCandidate?.equipment,
    date: updatedCandidate?.date,
    timeSlot: updatedCandidate?.timeSlot,
    algorithm: updatedCandidate?.algorithm,
    notes: updatedCandidate?.notes || [],
  })

  const scheduleIndex = schedules.findIndex((schedule) => schedule.id === id)
  schedules[scheduleIndex] = updatedSchedule
  return updatedSchedule
}

export function deleteSchedule(id) {
  const scheduleIndex = schedules.findIndex((schedule) => schedule.id === id)
  if (scheduleIndex === -1) {
    return false
  }

  schedules.splice(scheduleIndex, 1)
  return true
}

export function findScheduleById(id) {
  return schedules.find((schedule) => schedule.id === id) || null
}

export function getScheduleMetadata() {
  return {
    totalSchedules: schedules.length,
    latestUpdatedAt: schedules.at(-1)?.updatedAt || null,
  }
}
