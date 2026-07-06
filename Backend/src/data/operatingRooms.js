export const operatingRooms = [
  {
    id: 'room-4001',
    roomNumber: 'OR-01',
    availability: true,
    equipment: ['MRI Scanner', 'CT Scanner', 'Heart Monitor', 'Anesthesia Machine', 'Ventilator'],
    workingHours: { start: '07:00', end: '19:00' },
  },
  {
    id: 'room-4002',
    roomNumber: 'OR-02',
    availability: true,
    equipment: ['CT Scanner', 'Ventilator', 'Heart Monitor'],
    workingHours: { start: '08:00', end: '18:00' },
  },
  {
    id: 'room-4003',
    roomNumber: 'OR-03',
    availability: true,
    equipment: ['MRI Scanner', 'Robotic System', 'Anesthesia Machine', 'Heart Monitor'],
    workingHours: { start: '06:00', end: '16:00' },
  },
  {
    id: 'room-4004',
    roomNumber: 'OR-04',
    availability: false,
    equipment: ['CT Scanner', 'Anesthesia Machine'],
    workingHours: { start: '09:00', end: '17:00' },
  },
]
