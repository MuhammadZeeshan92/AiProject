import { createMockResponse } from './mockClient'

function buildScheduleSummary(formData, selectedDoctor, selectedRoom, selectedEquipment) {
  const equipmentCount = selectedEquipment.length
  const riskLevel = formData.priority === 'Emergency' ? 'Critical' : formData.priority === 'Urgent' ? 'Elevated' : 'Stable'

  return {
    scheduleId: `SCH-${String(Date.now()).slice(-6)}`,
    patientName: formData.patientName,
    surgeonName: selectedDoctor?.name ?? 'Assigned Surgeon',
    roomName: selectedRoom?.name ?? 'Assigned Room',
    assistantSurgeon: formData.assistantSurgeon,
    estimatedDuration: formData.estimatedDuration,
    algorithm: formData.algorithm,
    allocation: `${selectedRoom?.name ?? 'OR'} • ${formData.preferredDate} • ${formData.preferredTime}`,
    aiSummary: `The scheduler selected ${formData.algorithmLabel} to balance room utilization, surgeon availability, and equipment readiness.`,
    validations: [
      { label: 'Conflict check', value: 'Passed' },
      { label: 'Room utilization', value: 'Optimized' },
      { label: 'Equipment match', value: `${equipmentCount} items matched` },
      { label: 'Risk level', value: riskLevel },
    ],
    notes: [
      'No surgeon overlap detected for the requested slot.',
      'Room assignment matches required duration and priority.',
      'All required equipment selections are available.',
    ],
  }
}

export function generateSchedule(formData, selectedDoctor, selectedRoom, selectedEquipment) {
  const schedule = buildScheduleSummary(formData, selectedDoctor, selectedRoom, selectedEquipment)

  return createMockResponse(
    {
      schedule,
      message: 'Schedule generated successfully.',
    },
    900,
  )
}
