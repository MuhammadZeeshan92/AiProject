export default class Doctor {
  constructor({ id, name, specialization, availability, workingHours, dailyLimitHours }) {
    this.id = id
    this.name = name
    this.specialization = specialization
    this.availability = availability
    this.workingHours = workingHours
    this.dailyLimitHours = dailyLimitHours
  }
}
