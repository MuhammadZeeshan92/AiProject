export default class Patient {
  constructor({ id, name, medicalCondition, priority }) {
    this.id = id
    this.name = name
    this.medicalCondition = medicalCondition
    this.priority = priority
  }
}
