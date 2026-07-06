export default class Surgery {
  constructor({ id, type, durationMinutes, requiredSpecialization, requiredEquipment, priority }) {
    this.id = id
    this.type = type
    this.durationMinutes = durationMinutes
    this.requiredSpecialization = requiredSpecialization
    this.requiredEquipment = requiredEquipment
    this.priority = priority
  }
}
