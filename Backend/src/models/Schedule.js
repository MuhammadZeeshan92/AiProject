export default class Schedule {
  constructor({
    id,
    patient,
    surgeon,
    room,
    surgery,
    equipment,
    date,
    timeSlot,
    algorithm,
    status,
    notes,
    createdAt,
    updatedAt,
  }) {
    this.id = id
    this.patient = patient
    this.surgeon = surgeon
    this.room = room
    this.surgery = surgery
    this.equipment = equipment
    this.date = date
    this.timeSlot = timeSlot
    this.algorithm = algorithm
    this.status = status
    this.notes = notes
    this.createdAt = createdAt
    this.updatedAt = updatedAt
  }
}