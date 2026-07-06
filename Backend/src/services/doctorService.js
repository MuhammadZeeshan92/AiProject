import { doctors } from '../data/index.js'

export function getDoctors() {
  return doctors
}

export function getDoctorById(id) {
  return doctors.find((doctor) => doctor.id === id) || null
}

export function getAvailableDoctors() {
  return doctors.filter((doctor) => doctor.availability)
}
