const allowedAlgorithms = [
  'backtracking',
  'forward-checking',
  'ac3',
  'constraint-propagation',
  'mrv',
  'degree-heuristic',
  'lcv',
]

export function validateScheduleInput(payload) {
  const errors = []

  if (!payload || typeof payload !== 'object') {
    return ['Request body is required.']
  }

  // -------------------------------------------------------------------------
  // NEW: Multi-surgery payload format
  // Expects payload.doctors[], payload.rooms[], payload.surgeries[]
  // -------------------------------------------------------------------------
  const isMultiMode =
    Array.isArray(payload.doctors) &&
    Array.isArray(payload.rooms) &&
    Array.isArray(payload.surgeries) &&
    payload.surgeries.length > 0

  if (isMultiMode) {
    if (payload.doctors.length === 0) errors.push('At least one doctor is required.')
    if (payload.rooms.length === 0) errors.push('At least one operating room is required.')

    payload.doctors.forEach((doc, i) => {
      if (!doc.id) errors.push(`Doctor at index ${i} is missing an id.`)
      if (!doc.name || !String(doc.name).trim()) errors.push(`Doctor at index ${i} is missing a name.`)
      if (!doc.specialization || !String(doc.specialization).trim())
        errors.push(`Doctor at index ${i} is missing a specialization.`)
      if (!doc.workingHours || !doc.workingHours.start || !doc.workingHours.end)
        errors.push(`Doctor at index ${i} is missing working hours.`)
    })

    payload.rooms.forEach((room, i) => {
      if (!room.id) errors.push(`Room at index ${i} is missing an id.`)
      if (!room.workingHours || !room.workingHours.start || !room.workingHours.end)
        errors.push(`Room at index ${i} is missing working hours.`)
    })

    payload.surgeries.forEach((request, i) => {
      if (!request.patientName || !String(request.patientName).trim())
        errors.push(`Surgery at index ${i} is missing a patient name.`)
      if (!request.patientId || !String(request.patientId).trim())
        errors.push(`Surgery at index ${i} is missing a patient ID.`)
      if (!request.surgeryType || !String(request.surgeryType).trim())
        errors.push(`Surgery at index ${i} is missing a surgery type.`)
      if (!request.priority || !String(request.priority).trim())
        errors.push(`Surgery at index ${i} is missing a priority.`)
      if (!Array.isArray(request.equipment) || request.equipment.length === 0)
        errors.push(`Surgery at index ${i} requires at least one equipment item.`)
    })

    const algorithm = payload.algorithm || (payload.surgeries[0]?.algorithm)
    if (!algorithm || !allowedAlgorithms.includes(algorithm))
      errors.push('A valid scheduling algorithm is required.')

    return errors
  }

  // -------------------------------------------------------------------------
  // LEGACY: Single-surgery flat format (backwards compatible)
  // -------------------------------------------------------------------------
  const requests =
    Array.isArray(payload.surgeries) && payload.surgeries.length > 0 ? payload.surgeries : [payload]

  for (const request of requests) {
    if (!request.patientName || !request.patientName.trim()) errors.push('Patient name is required.')
    if (!request.patientId || !request.patientId.trim()) errors.push('Patient ID is required.')
    if (!request.surgeonId || !request.surgeonId.trim()) errors.push('Surgeon is required.')
    if (!request.roomId || !request.roomId.trim()) errors.push('Operating room is required.')
    if (!Array.isArray(request.equipment) || request.equipment.length === 0)
      errors.push('At least one equipment item is required.')
    if (!request.surgeryType || !request.surgeryType.trim()) errors.push('Surgery type is required.')
    if (!request.priority || !request.priority.trim()) errors.push('Priority is required.')
    if (!request.algorithm || !allowedAlgorithms.includes(request.algorithm))
      errors.push('A valid scheduling algorithm is required.')
  }

  return errors
}

export function validateUpdateInput(payload) {
  return payload && typeof payload === 'object' ? [] : ['Update payload is required.']
}
