import { useEffect, useState } from 'react'
import { ArrowLeft, CircleAlert, Loader2, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../../components/common/Container'
import SiteNavbar from '../../components/layout/SiteNavbar'
import SurfaceCard from '../../components/common/SurfaceCard'
import SelectField from '../../components/forms/SelectField'
import TextField from '../../components/forms/TextField'
import SchedulerFormSection from '../../components/scheduler/SchedulerFormSection'
import SchedulerResultPanel from '../../components/scheduler/SchedulerResultPanel'
import { getApiErrorMessage } from '../../services/api'
import {
  algorithmOptions,
  defaultSchedulerForm,
  genderOptions,
  priorityOptions,
  surgeryTypeOptions,
} from '../../constants/schedulerOptions'
import { getDoctors } from '../../services/doctorService'
import { getEquipment } from '../../services/equipmentService'
import { getRooms } from '../../services/roomService'
import { createSchedule } from '../../services/scheduleService'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function uid() {
  return Math.random().toString(36).slice(2, 9)
}

const defaultDoctor = {
  name: '',
  specialization: '',
  availabilityStart: '08:00',
  availabilityEnd: '17:00',
}

const defaultRoom = {
  roomNumber: '',
  equipmentInput: '',
}

const initialState = {
  status: 'idle',
  error: '',
  successMessage: '',
  schedules: [],
  schedule: null,
  unschedulable: [],
  statistics: null,
}

// ---------------------------------------------------------------------------
// Small sub-components (inline, no new files)
// ---------------------------------------------------------------------------
function SectionAccent({ color = 'brand' }) {
  const bg = color === 'emerald' ? 'bg-emerald-700' : 'bg-brand-600'
  return <div className={`h-8 w-1 rounded-full ${bg}`} />
}

function SurgeryListItem({ surgery, index, onRemove }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm">
      <div>
        <span className="font-medium text-ink">{surgery.patientName || `Surgery ${index + 1}`}</span>
        <span className="ml-2 text-muted">— {surgery.surgeryType} • {surgery.priority}</span>
      </div>
      <button
        type="button"
        aria-label="Remove surgery"
        onClick={() => onRemove(surgery._uid)}
        className="ml-4 rounded-lg p-1 text-rose-500 transition hover:bg-rose-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

function DoctorListItem({ doctor, index, onRemove }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm">
      <div>
        <span className="font-medium text-ink">{doctor.name || `Doctor ${index + 1}`}</span>
        <span className="ml-2 text-muted">— {doctor.specialization} • {doctor.workingHours?.start}–{doctor.workingHours?.end}</span>
      </div>
      <button
        type="button"
        aria-label="Remove doctor"
        onClick={() => onRemove(doctor._uid)}
        className="ml-4 rounded-lg p-1 text-rose-500 transition hover:bg-rose-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

function RoomListItem({ room, index, onRemove }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm">
      <div>
        <span className="font-medium text-ink">{room.roomNumber || `Room ${index + 1}`}</span>
        <span className="ml-2 text-muted">— {(room.equipment || []).join(', ') || 'No equipment'}</span>
      </div>
      <button
        type="button"
        aria-label="Remove room"
        onClick={() => onRemove(room._uid)}
        className="ml-4 rounded-lg p-1 text-rose-500 transition hover:bg-rose-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

const testCases = {
  case1: [
    {
      patientName: 'Ali Hassan',
      patientId: 'P001',
      gender: 'Male',
      age: '32',
      medicalCondition: 'Appendicitis',
      surgeryType: 'Laparoscopic Appendectomy',
      priority: 'Urgent',
      estimatedDuration: '90',
      equipment: ['Heart Monitor', 'Anesthesia Machine'],
      preferredDate: new Date(Date.now() + 86400000)
        .toISOString()
        .split('T')[0],
      preferredTime: '08:00',
      assistantSurgeon: 'Dr. Ahmed',
    },
    {
      patientName: 'Sara Khan',
      patientId: 'P002',
      gender: 'Female',
      age: '45',
      medicalCondition: 'Knee Injury',
      surgeryType: 'Knee Arthroscopy',
      priority: 'Routine',
      estimatedDuration: '120',
      equipment: ['CT Scanner', 'Ventilator'],
      preferredDate: new Date(Date.now() + 86400000)
        .toISOString()
        .split('T')[0],
      preferredTime: '09:00',
      assistantSurgeon: 'Dr. Bilal',
    },
  ],
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
function SchedulerPage() {
  // ── Existing single-surgery form state (unchanged) ──────────────────────
  const [formData, setFormData] = useState(defaultSchedulerForm)
  const [fieldErrors, setFieldErrors] = useState({})

  // ── Seed metadata from backend (doctors/rooms/equipment for dropdowns) ───
  const [seedDoctors, setSeedDoctors] = useState([])
  const [seedRooms, setSeedRooms] = useState([])
  const [equipment, setEquipment] = useState([])
  const [loadingMetadata, setLoadingMetadata] = useState(true)

  // ── Multi-entry lists ────────────────────────────────────────────────────
  const [surgeryList, setSurgeryList] = useState([])   // staged surgeries
  const [doctorList, setDoctorList] = useState([])     // custom doctors
  const [roomList, setRoomList] = useState([])         // custom rooms

  // ── Custom doctor / room forms ───────────────────────────────────────────
  const [doctorForm, setDoctorForm] = useState(defaultDoctor)
  const [roomForm, setRoomForm] = useState(defaultRoom)
  const [showDoctorForm, setShowDoctorForm] = useState(false)
  const [showRoomForm, setShowRoomForm] = useState(false)

  // ── Submission state (unchanged) ─────────────────────────────────────────
  const [submission, setSubmission] = useState(initialState)

  // ── Algorithm selection (global, shared across all surgeries) ────────────
  const [algorithm, setAlgorithm] = useState(algorithmOptions[0].value)

  const loadTestCase = (name) => {
    const surgeries = testCases[name]

    setSurgeryList(
      surgeries.map((s) => ({
        ...s,
        _uid: uid(),
        algorithm,
      })),
    )

    setSubmission(initialState)
  }

  // ── Load seed data ────────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true
    Promise.all([getDoctors(), getRooms(), getEquipment()])
      .then(([doctorRes, roomRes, equipmentRes]) => {
        if (!isMounted) return
        setSeedDoctors(doctorRes.data.doctors)
        setSeedRooms(
          roomRes.data.rooms.map((room) => ({
            ...room,
            name: room.roomNumber,
            wing: room.availability ? 'Available' : 'Unavailable',
            status: room.availability ? 'Available' : 'Unavailable',
          })),
        )
        setEquipment(equipmentRes.data.equipment.map((item) => item.name))
        setLoadingMetadata(false)
      })
      .catch(() => {
        if (!isMounted) return
        setLoadingMetadata(false)
      })
    return () => { isMounted = false }
  }, [])

  // ── Field helpers (unchanged) ─────────────────────────────────────────────
  const updateField = (field, value) =>
    setFormData((cur) => ({ ...cur, [field]: value }))

  const toggleEquipment = (item) =>
    setFormData((cur) => ({
      ...cur,
      equipment: cur.equipment.includes(item)
        ? cur.equipment.filter((e) => e !== item)
        : [...cur.equipment, item],
    }))

  // ── Validate the staging form ──────────────────────────────────────────────
  const validateStagingForm = () => {
    const errs = {}
    if (!formData.patientName.trim()) errs.patientName = 'Patient name is required.'
    if (!formData.patientId.trim()) errs.patientId = 'Patient ID is required.'
    if (!formData.age.trim()) errs.age = 'Age is required.'
    if (!formData.medicalCondition.trim()) errs.medicalCondition = 'Medical condition is required.'
    if (!formData.estimatedDuration.trim()) errs.estimatedDuration = 'Estimated duration is required.'
    if (!formData.preferredDate) errs.preferredDate = 'Preferred date is required.'
    if (!formData.preferredTime) errs.preferredTime = 'Preferred time is required.'
    if (!formData.assistantSurgeon.trim()) errs.assistantSurgeon = 'Assistant surgeon is required.'
    if (formData.equipment.length === 0) errs.equipment = 'Select at least one equipment item.'
    return errs
  }

  // ── Add surgery to list ────────────────────────────────────────────────────
  const handleAddSurgery = () => {
    const errs = validateStagingForm()
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSurgeryList((cur) => [
      ...cur,
      {
        ...formData,
        _uid: uid(),
        algorithm,
      },
    ])
    setFormData(defaultSchedulerForm)
    setFieldErrors({})
  }

  // ── Remove helpers ─────────────────────────────────────────────────────────
  const removeSurgery = (_uid) => setSurgeryList((cur) => cur.filter((s) => s._uid !== _uid))
  const removeDoctor = (_uid) => setDoctorList((cur) => cur.filter((d) => d._uid !== _uid))
  const removeRoom = (_uid) => setRoomList((cur) => cur.filter((r) => r._uid !== _uid))

  // ── Add doctor ─────────────────────────────────────────────────────────────
  const handleAddDoctor = () => {
    if (!doctorForm.name.trim() || !doctorForm.specialization.trim()) return
    setDoctorList((cur) => [
      ...cur,
      {
        id: `custom-doc-${uid()}`,
        name: doctorForm.name,
        specialization: doctorForm.specialization,
        availability: true,
        workingHours: {
          start: doctorForm.availabilityStart || '08:00',
          end: doctorForm.availabilityEnd || '17:00',
        },
        _uid: uid(),
      },
    ])
    setDoctorForm(defaultDoctor)
    setShowDoctorForm(false)
  }

  // ── Add room ───────────────────────────────────────────────────────────────
  const handleAddRoom = () => {
    if (!roomForm.roomNumber.trim()) return
    const equipArr = roomForm.equipmentInput
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean)
    setRoomList((cur) => [
      ...cur,
      {
        id: `custom-room-${uid()}`,
        roomNumber: roomForm.roomNumber,
        availability: true,
        equipment: equipArr,
        workingHours: { start: '07:00', end: '19:00' },
        _uid: uid(),
      },
    ])
    setRoomForm(defaultRoom)
    setShowRoomForm(false)
  }

  // ── Final submit ──────────────────────────────────────────────────────────
  const handleSubmit = async (event) => {
    event.preventDefault()

    // Merge seed doctors + custom doctors; same for rooms
    const allDoctors = [
      ...seedDoctors,
      ...doctorList.map(({ _uid, ...d }) => d),
    ]
    const allRooms = [
      ...seedRooms.map((r) => ({
        id: r.id,
        roomNumber: r.roomNumber || r.name,
        availability: r.availability,
        equipment: r.equipment || [],
        workingHours: r.workingHours || { start: '07:00', end: '19:00' },
      })),
      ...roomList.map(({ _uid, ...r }) => r),
    ]

    if (surgeryList.length === 0) {
      setSubmission({
        ...initialState,
        status: 'error',
        error: 'Add at least one surgery before generating a schedule.',
      })
      return
    }

    if (allDoctors.length === 0) {
      setSubmission({
        ...initialState,
        status: 'error',
        error: 'No doctors available. Add a doctor or ensure the server seed data loads.',
      })
      return
    }

    if (allRooms.length === 0) {
      setSubmission({
        ...initialState,
        status: 'error',
        error: 'No operating rooms available. Add a room or ensure the server seed data loads.',
      })
      return
    }

    setSubmission({ status: 'loading', error: '', successMessage: '', schedules: null, schedule: null, statistics: null })

    try {
      const payload = {
        // Dynamic collections
        doctors: allDoctors,
        rooms: allRooms,
        patients: surgeryList.map((s) => ({
          id: s.patientId,
          name: s.patientName,
          age: s.age,
          gender: s.gender,
        })),
        // Each staged surgery becomes one CSP variable
        surgeries: surgeryList.map(({ _uid, ...s }) => ({
          id: s.patientId,
          patientId: s.patientId,
          patientName: s.patientName,
          medicalCondition: s.medicalCondition,
          surgeonId: s.surgeonId || '',
          roomId: s.roomId || '',
          equipment: s.equipment,
          surgeryType: s.surgeryType,
          estimatedDuration: s.estimatedDuration,
          requiredSpecialization: s.requiredSpecialization || '',
          priority: s.priority,
          preferredDate: s.preferredDate,
          preferredTime: s.preferredTime,
          algorithm,
        })),
        algorithm,
        algorithmLabel: algorithmOptions.find((o) => o.value === algorithm)?.label ?? algorithm,
      }

      const response = await createSchedule(payload)
      setSubmission({
        status: 'success',
        error: '',
        successMessage: response.message,
        schedules:
          response.data.schedules ||
          (response.data.schedule ? [response.data.schedule] : []),
        schedule: response.data.schedule,
        unschedulable: response.data.unschedulable || [],
        statistics: response.data.statistics,
        unschedulable: response.data.unschedulable || [],
      })
    } catch (error) {
      const errorMessage = getApiErrorMessage(
        error,
        'Unable to generate schedule. Please review the inputs and try again.',
      )
      setSubmission({ status: 'error', error: errorMessage, successMessage: '', schedules: null, schedule: null, statistics: null })
    }
  }

  const isGenerating = submission.status === 'loading'

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteNavbar />
      <main className="pb-10 pt-7 sm:pt-10">
        <Container>
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-brand-600 transition hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <div className="max-w-3xl pb-8">
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
              Operating Room Surgery Scheduler
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">
              Add multiple patients and surgeries, then generate a conflict-free schedule using the
              CSP engine (MRV → Degree → LCV → Forward Checking → Backtracking).
            </p>
          </div>

          {submission.status === 'error' && submission.error ? (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <CircleAlert className="h-4 w-4 shrink-0" />
              {submission.error}
            </div>
          ) : null}

          {/* ── CUSTOM DOCTORS ─────────────────────────────────────────────── */}
          <SurfaceCard className="mb-6 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SectionAccent color="emerald" />
                <h2 className="text-xl font-medium text-ink">Additional Doctors</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowDoctorForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Doctor
              </button>
            </div>

            {showDoctorForm && (
              <div className="mb-4 rounded-xl border border-dashed border-brand-200 bg-brand-50/40 p-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <TextField
                    id="doctorName"
                    label="Doctor Name"
                    placeholder="Dr. Jane Smith"
                    value={doctorForm.name}
                    onChange={(e) => setDoctorForm((f) => ({ ...f, name: e.target.value }))}
                  />
                  <TextField
                    id="doctorSpec"
                    label="Specialization"
                    placeholder="General Surgery"
                    value={doctorForm.specialization}
                    onChange={(e) => setDoctorForm((f) => ({ ...f, specialization: e.target.value }))}
                  />
                  <TextField
                    id="doctorStart"
                    label="Work Start"
                    type="time"
                    value={doctorForm.availabilityStart}
                    onChange={(e) => setDoctorForm((f) => ({ ...f, availabilityStart: e.target.value }))}
                  />
                  <TextField
                    id="doctorEnd"
                    label="Work End"
                    type="time"
                    value={doctorForm.availabilityEnd}
                    onChange={(e) => setDoctorForm((f) => ({ ...f, availabilityEnd: e.target.value }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddDoctor}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Save Doctor
                </button>
              </div>
            )}

            {doctorList.length > 0 ? (
              <div className="space-y-2">
                {doctorList.map((d, i) => (
                  <DoctorListItem key={d._uid} doctor={d} index={i} onRemove={removeDoctor} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">
                Seed doctors are loaded from the server. Add extra doctors here if needed.
              </p>
            )}
          </SurfaceCard>

          {/* ── CUSTOM ROOMS ──────────────────────────────────────────────── */}
          <SurfaceCard className="mb-6 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SectionAccent color="emerald" />
                <h2 className="text-xl font-medium text-ink">Additional Operating Rooms</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRoomForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Room
              </button>
            </div>

            {showRoomForm && (
              <div className="mb-4 rounded-xl border border-dashed border-brand-200 bg-brand-50/40 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    id="roomNumber"
                    label="Room Number / Name"
                    placeholder="OR-05"
                    value={roomForm.roomNumber}
                    onChange={(e) => setRoomForm((f) => ({ ...f, roomNumber: e.target.value }))}
                  />
                  <TextField
                    id="roomEquipment"
                    label="Equipment (comma-separated)"
                    placeholder="Heart Monitor, Ventilator"
                    value={roomForm.equipmentInput}
                    onChange={(e) => setRoomForm((f) => ({ ...f, equipmentInput: e.target.value }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddRoom}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Save Room
                </button>
              </div>
            )}

            {roomList.length > 0 ? (
              <div className="space-y-2">
                {roomList.map((r, i) => (
                  <RoomListItem key={r._uid} room={r} index={i} onRemove={removeRoom} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">
                Seed operating rooms are loaded from the server. Add extra rooms here if needed.
              </p>
            )}
          </SurfaceCard>

          {/* ── STAGED SURGERIES LIST ─────────────────────────────────────── */}
          {surgeryList.length > 0 && (
            <SurfaceCard className="mb-6 p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <SectionAccent />
                <h2 className="text-xl font-medium text-ink">
                  Surgeries to Schedule ({surgeryList.length})
                </h2>
              </div>
              <div className="space-y-2">
                {surgeryList.map((s, i) => (
                  <SurgeryListItem key={s._uid} surgery={s} index={i} onRemove={removeSurgery} />
                ))}
              </div>
            </SurfaceCard>
          )}

          <SurfaceCard className="mb-6 p-5">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => loadTestCase('case1')}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Load Test Case 1
              </button>
            </div>
          </SurfaceCard>

          {/* ── SURGERY STAGING FORM (existing SchedulerFormSection) ──────── */}
          <div className="space-y-6">
            <SchedulerFormSection
              doctors={seedDoctors}
              rooms={seedRooms}
              equipment={equipment}
              formData={formData}
              fieldErrors={fieldErrors}
              onUpdateField={updateField}
              onToggleEquipment={toggleEquipment}
              genderOptions={genderOptions}
              priorityOptions={priorityOptions}
              surgeryTypeOptions={surgeryTypeOptions}
              algorithmOptions={algorithmOptions}
            />

            {/* Algorithm picker applies globally */}
            <SurfaceCard className="p-5 sm:p-6">
              <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr] lg:items-end">
                <div>
                  <div className="mb-5 flex items-center gap-3">
                    <SectionAccent />
                    <h2 className="text-xl font-medium text-ink">AI Scheduling Algorithm</h2>
                  </div>
                  <p className="max-w-2xl text-sm leading-6 text-muted">
                    This algorithm is applied to <strong>all</strong> surgeries in the list when
                    you hit Generate.
                  </p>
                </div>
                <SelectField
                  id="algorithm"
                  label="Algorithm Choice"
                  options={algorithmOptions}
                  value={algorithm}
                  onChange={(e) => setAlgorithm(e.target.value)}
                />
              </div>
            </SurfaceCard>

            {/* ── ADD SURGERY + GENERATE buttons ────────────────────────── */}
            <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleAddSurgery}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border border-brand-400 bg-white px-6 py-4 text-sm font-semibold text-brand-600 shadow-sm transition hover:bg-brand-50 sm:w-[240px]"
              >
                <Plus className="h-4 w-4" />
                Add to Surgery List
              </button>

              <form onSubmit={handleSubmit}>
                <button
                  type="submit"
                  className="inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-brand-600 px-6 py-4 text-sm font-semibold text-white shadow-[0_16px_30px_rgba(47,79,209,0.24)] transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-400 sm:w-[240px]"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </span>
                  ) : (
                    `Generate AI Schedule${surgeryList.length > 1 ? ` (${surgeryList.length})` : ''}`
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="mt-8">
            <SchedulerResultPanel submission={submission} loadingMetadata={loadingMetadata} />
          </div>
        </Container>
      </main>
    </div>
  )
}

export default SchedulerPage
