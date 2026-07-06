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

  const requests = Array.isArray(payload.surgeries) && payload.surgeries.length > 0 ? payload.surgeries : [payload]

  for (const request of requests) {
    if (!request.patientName || !request.patientName.trim()) errors.push('Patient name is required.')
    if (!request.patientId || !request.patientId.trim()) errors.push('Patient ID is required.')
    if (!request.surgeonId || !request.surgeonId.trim()) errors.push('Surgeon is required.')
    if (!request.roomId || !request.roomId.trim()) errors.push('Operating room is required.')
    if (!Array.isArray(request.equipment) || request.equipment.length === 0) errors.push('At least one equipment item is required.')
    if (!request.surgeryType || !request.surgeryType.trim()) errors.push('Surgery type is required.')
    if (!request.priority || !request.priority.trim()) errors.push('Priority is required.')
    if (!request.algorithm || !allowedAlgorithms.includes(request.algorithm)) errors.push('A valid scheduling algorithm is required.')
  }

  return errors
}

export function validateUpdateInput(payload) {
  return payload && typeof payload === 'object' ? [] : ['Update payload is required.']
}
