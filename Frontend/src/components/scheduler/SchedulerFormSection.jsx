import SurfaceCard from '../common/SurfaceCard'
import CheckboxGrid from '../forms/CheckboxGrid'
import SelectField from '../forms/SelectField'
import TextField from '../forms/TextField'
import ToggleGroup from '../forms/ToggleGroup'

function SchedulerFormSection({
  doctors,
  rooms,
  equipment,
  formData,
  fieldErrors,
  onUpdateField,
  onToggleEquipment,
  genderOptions,
  priorityOptions,
  surgeryTypeOptions,
  algorithmOptions,
}) {
  const selectedDoctor = doctors.find((doctor) => doctor.id === formData.surgeonId)
  const selectedRoom = rooms.find((room) => room.id === formData.roomId)

  return (
    <div className="space-y-6">
      <SurfaceCard className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-8 w-1 rounded-full bg-emerald-700" />
          <h2 className="text-xl font-medium text-ink">Patient Information</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <TextField
            id="patientName"
            label="Full Name"
            placeholder="e.g. John Doe"
            value={formData.patientName}
            onChange={(event) => onUpdateField('patientName', event.target.value)}
            aria-invalid={Boolean(fieldErrors.patientName)}
          />
          <TextField
            id="patientId"
            label="Patient ID"
            placeholder="PX-44920"
            value={formData.patientId}
            onChange={(event) => onUpdateField('patientId', event.target.value)}
            aria-invalid={Boolean(fieldErrors.patientId)}
          />
          <TextField
            id="age"
            label="Age"
            type="number"
            placeholder="45"
            value={formData.age}
            onChange={(event) => onUpdateField('age', event.target.value)}
            aria-invalid={Boolean(fieldErrors.age)}
          />
          <SelectField
            id="gender"
            label="Gender"
            options={genderOptions}
            value={formData.gender}
            onChange={(event) => onUpdateField('gender', event.target.value)}
          />
          <div className="md:col-span-2">
            <TextField
              id="medicalCondition"
              label="Medical Condition"
              placeholder="Acute Appendicitis"
              value={formData.medicalCondition}
              onChange={(event) => onUpdateField('medicalCondition', event.target.value)}
              aria-invalid={Boolean(fieldErrors.medicalCondition)}
            />
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-8 w-1 rounded-full bg-brand-600" />
          <h2 className="text-xl font-medium text-ink">Surgery Information</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <SelectField
            id="surgeryType"
            label="Surgery Type"
            options={surgeryTypeOptions}
            value={formData.surgeryType}
            onChange={(event) => onUpdateField('surgeryType', event.target.value)}
          />
          <TextField
            id="estimatedDuration"
            label="Duration (Minutes)"
            type="number"
            placeholder="90"
            value={formData.estimatedDuration}
            onChange={(event) => onUpdateField('estimatedDuration', event.target.value)}
            aria-invalid={Boolean(fieldErrors.estimatedDuration)}
          />
          <div className="md:col-span-1">
            <ToggleGroup
              label="Priority Level"
              options={priorityOptions}
              value={formData.priority}
              onChange={(value) => onUpdateField('priority', value)}
            />
          </div>
          <TextField
            id="preferredDate"
            label="Preferred Date"
            type="date"
            value={formData.preferredDate}
            onChange={(event) => onUpdateField('preferredDate', event.target.value)}
            aria-invalid={Boolean(fieldErrors.preferredDate)}
          />
          <TextField
            id="preferredTime"
            label="Preferred Time"
            type="time"
            value={formData.preferredTime}
            onChange={(event) => onUpdateField('preferredTime', event.target.value)}
            aria-invalid={Boolean(fieldErrors.preferredTime)}
          />
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-8 w-1 rounded-full bg-emerald-700" />
          <h2 className="text-xl font-medium text-ink">Surgeon & OR Selection</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            id="surgeonId"
            label="Select Surgeon"
            options={[{ label: 'Choose a surgeon', value: '' }, ...doctors.map((doctor) => ({
              label: `${doctor.name} (${doctor.specialization})`,
              value: doctor.id,
            }))]}
            value={formData.surgeonId}
            onChange={(event) => onUpdateField('surgeonId', event.target.value)}
            aria-invalid={Boolean(fieldErrors.surgeonId)}
          />
          <TextField
            id="assistantSurgeon"
            label="Assistant Surgeon"
            placeholder={selectedDoctor?.assistant ?? 'Dr. Sarah Miller'}
            value={formData.assistantSurgeon}
            onChange={(event) => onUpdateField('assistantSurgeon', event.target.value)}
            aria-invalid={Boolean(fieldErrors.assistantSurgeon)}
          />
          <div>
            <SelectField
              id="roomId"
              label="Preferred Room"
              options={[{ label: 'Choose a room', value: '' }, ...rooms.map((room) => ({
                label: `${room.name} (${room.wing})`,
                value: room.id,
              }))]}
              value={formData.roomId}
              onChange={(event) => onUpdateField('roomId', event.target.value)}
              aria-invalid={Boolean(fieldErrors.roomId)}
            />
            {selectedRoom ? (
              <p
                className={`mt-2 rounded-lg px-3 py-2 text-xs font-medium ${
                  selectedRoom.status === 'Available'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                Room {selectedRoom.name} is currently {selectedRoom.status.toLowerCase()} for the selected slot.
              </p>
            ) : null}
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-8 w-1 rounded-full bg-brand-600" />
          <h2 className="text-xl font-medium text-ink">Equipment Requirements</h2>
        </div>
        <CheckboxGrid label="Multi Select" items={equipment} value={formData.equipment} onChange={onToggleEquipment} />
        {fieldErrors.equipment ? <p className="mt-2 text-sm text-rose-600">{fieldErrors.equipment}</p> : null}
      </SurfaceCard>

      <SurfaceCard className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr] lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="h-8 w-1 rounded-full bg-brand-600" />
              <h2 className="text-xl font-medium text-ink">AI Scheduling Configuration</h2>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-muted">
              Select the solver heuristic for the CSP algorithm to optimize for speed or satisfaction.
            </p>
          </div>
          <SelectField
            id="algorithm"
            label="Algorithm Choice"
            options={algorithmOptions}
            value={formData.algorithm}
            onChange={(event) => {
              const option = algorithmOptions.find((entry) => entry.value === event.target.value)
              onUpdateField('algorithm', event.target.value)
              onUpdateField('algorithmLabel', option?.label ?? event.target.value)
            }}
          />
        </div>
      </SurfaceCard>
    </div>
  )
}

export default SchedulerFormSection
