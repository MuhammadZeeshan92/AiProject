import { useEffect, useState } from 'react'
import { ArrowLeft, CircleAlert, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../../components/common/Container'
import SiteNavbar from '../../components/layout/SiteNavbar'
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

const initialState = {
  status: 'idle',
  error: '',
  successMessage: '',
  schedule: null,
  statistics: null,
}

function SchedulerPage() {
  const [formData, setFormData] = useState(defaultSchedulerForm)
  const [doctors, setDoctors] = useState([])
  const [rooms, setRooms] = useState([])
  const [equipment, setEquipment] = useState([])
  const [loadingMetadata, setLoadingMetadata] = useState(true)
  const [submission, setSubmission] = useState(initialState)
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    let isMounted = true

    Promise.all([getDoctors(), getRooms(), getEquipment()])
      .then(([doctorResponse, roomResponse, equipmentResponse]) => {
        if (!isMounted) {
          return
        }

        setDoctors(doctorResponse.data.doctors)
        setRooms(
          roomResponse.data.rooms.map((room) => ({
            ...room,
            name: room.roomNumber,
            wing: room.availability ? 'Available' : 'Unavailable',
            status: room.availability ? 'Available' : 'Unavailable',
          })),
        )
        setEquipment(equipmentResponse.data.equipment.map((item) => item.name))
        setLoadingMetadata(false)
      })
      .catch(() => {
        if (!isMounted) {
          return
        }

        setLoadingMetadata(false)
        setSubmission({
          status: 'error',
          error: 'Unable to load scheduling data. Please try again.',
          successMessage: '',
          schedule: null,
          statistics: null,
        })
      })

    return () => {
      isMounted = false
    }
  }, [])

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const toggleEquipment = (item) => {
    setFormData((current) => ({
      ...current,
      equipment: current.equipment.includes(item)
        ? current.equipment.filter((entry) => entry !== item)
        : [...current.equipment, item],
    }))
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!formData.patientName.trim()) nextErrors.patientName = 'Patient name is required.'
    if (!formData.patientId.trim()) nextErrors.patientId = 'Patient ID is required.'
    if (!formData.age.trim()) nextErrors.age = 'Age is required.'
    if (!formData.medicalCondition.trim()) nextErrors.medicalCondition = 'Medical condition is required.'
    if (!formData.estimatedDuration.trim()) nextErrors.estimatedDuration = 'Estimated duration is required.'
    if (!formData.preferredDate) nextErrors.preferredDate = 'Preferred date is required.'
    if (!formData.preferredTime) nextErrors.preferredTime = 'Preferred time is required.'
    if (!formData.surgeonId) nextErrors.surgeonId = 'Select a surgeon.'
    if (!formData.assistantSurgeon.trim()) nextErrors.assistantSurgeon = 'Assistant surgeon is required.'
    if (!formData.roomId) nextErrors.roomId = 'Select an operating room.'
    if (formData.equipment.length === 0) nextErrors.equipment = 'Select at least one equipment item.'

    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateForm()
    setFieldErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSubmission({
        status: 'error',
        error: 'Please complete the required fields before generating a schedule.',
        successMessage: '',
        schedule: null,
          statistics: null,
      })
      return
    }

    setSubmission({
      status: 'loading',
      error: '',
      successMessage: '',
      schedule: null,
      statistics: null,
    })

    try {
      const response = await createSchedule(
        {
          ...formData,
          algorithmLabel:
            algorithmOptions.find((option) => option.value === formData.algorithm)?.label ?? formData.algorithm,
        },
      )

      setSubmission({
        status: 'success',
        error: '',
        successMessage: response.message,
        schedule: response.data.schedule,
        statistics: response.data.statistics,
      })
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, 'Unable to generate schedule. Please review the inputs and try again.')
      setSubmission({
        status: 'error',
        error: errorMessage,
        successMessage: '',
        schedule: null,
        statistics: null,
      })
    }
  }

  const isGenerating = submission.status === 'loading'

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
              Configure surgical variables to compute the optimal theater allocation using advanced CSP (Constraint Satisfaction Problem) algorithms.
            </p>
          </div>

          {submission.status === 'error' && submission.error ? (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <CircleAlert className="h-4 w-4 shrink-0" />
              {submission.error}
            </div>
          ) : null}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <SchedulerFormSection
              doctors={doctors}
              rooms={rooms}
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

            <div className="flex justify-center pt-2">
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
                  'Generate AI Schedule'
                )}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <SchedulerResultPanel submission={submission} loadingMetadata={loadingMetadata} />
          </div>
        </Container>
      </main>
    </div>
  )
}

export default SchedulerPage
