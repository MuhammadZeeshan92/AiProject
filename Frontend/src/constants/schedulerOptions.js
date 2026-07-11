export const genderOptions = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
]

export const priorityOptions = [
  { label: 'Routine', value: 'Routine' },
  { label: 'Urgent', value: 'Urgent' },
  { label: 'Emergency', value: 'Emergency' },
]

export const surgeryTypeOptions = [
  { label: 'Laparoscopic Appendectomy', value: 'Laparoscopic Appendectomy' },
  { label: 'Knee Arthroscopy', value: 'Knee Arthroscopy' },
  { label: 'Coronary Bypass', value: 'Coronary Bypass' },
  { label: 'Craniotomy', value: 'Craniotomy' },
]

export const algorithmOptions = [
  {
    label: 'MRV (Minimum Remaining Value)',
    value: 'mrv',
    description: 'Selects the most constrained case first.',
  },
  {
    label: 'Backtracking Search',
    value: 'backtracking',
    description: 'Explores valid allocations and backtracks on conflict.',
  },
  {
    label: 'Forward Checking',
    value: 'forward-checking',
    description: 'Prunes invalid choices before assignment.',
  },
  {
    label: 'Constraint Propagation',
    value: 'constraint-propagation',
    description: 'Propagates constraints across rooms and resources.',
  },
]

// backtracking
// {
//   useMRV: false,
//   useDegree: false,
//   useLCV: false,
//   useForwardChecking: false,
//   useAC3: false,
// }

// Uses only:

// ✅ Backtracking
// forward-checking
// {
//   useMRV: false,
//   useDegree: false,
//   useLCV: false,
//   useForwardChecking: true,
//   useAC3: false,
// }

// Uses:

// ✅ Backtracking
// ✅ Forward Checking
// mrv
// {
//   useMRV: true,
//   useDegree: false,
//   useLCV: false,
//   useForwardChecking: false,
//   useAC3: false,
// }

// Uses:

// ✅ Backtracking
// ✅ MRV

// Only MRV is enabled. Degree and LCV are not used.

// constraint-propagation
// {
//   useMRV: true,
//   useDegree: true,
//   useLCV: true,
//   useForwardChecking: true,
//   useAC3: true,
// }

// Uses:

// ✅ Backtracking
// ✅ MRV
// ✅ Degree Heuristic
// ✅ LCV
// ✅ Forward Checking
// ✅ AC-3

// Everything is enabled.

export const defaultSchedulerForm = {
  patientName: '',
  patientId: '',  
  age: '',
  gender: genderOptions[0].value,
  medicalCondition: '',
  surgeryType: surgeryTypeOptions[0].value,
  estimatedDuration: '',
  priority: priorityOptions[1].value,
  preferredDate: '',
  preferredTime: '',
  surgeonId: '',
  assistantSurgeon: '',
  roomId: '',
  equipment: [],
  requiredSpecialization: '',
  algorithm: algorithmOptions[0].value,
  algorithmLabel: algorithmOptions[0].label,
}
