export const surgeries = [
  {
    id: 'surg-3001',
    type: 'Laparoscopic Appendectomy',
    durationMinutes: 90,
    requiredSpecialization: 'General Surgery',
    requiredEquipment: ['Heart Monitor', 'Anesthesia Machine'],
    priority: 'Urgent',
  },
  {
    id: 'surg-3002',
    type: 'Knee Arthroscopy',
    durationMinutes: 120,
    requiredSpecialization: 'Orthopedic Surgery',
    requiredEquipment: ['CT Scanner', 'Ventilator'],
    priority: 'Routine',
  },
  {
    id: 'surg-3003',
    type: 'Coronary Bypass',
    durationMinutes: 180,
    requiredSpecialization: 'Cardiothoracic Surgery',
    requiredEquipment: ['Heart Monitor', 'Anesthesia Machine', 'Ventilator'],
    priority: 'Emergency',
  },
  {
    id: 'surg-3004',
    type: 'Craniotomy',
    durationMinutes: 210,
    requiredSpecialization: 'Neurosurgery',
    requiredEquipment: ['MRI Scanner', 'Robotic System', 'Anesthesia Machine'],
    priority: 'Emergency',
  },
]
