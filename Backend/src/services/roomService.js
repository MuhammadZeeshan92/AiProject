import { operatingRooms } from '../data/index.js'

export function getRooms() {
  return operatingRooms
}

export function getRoomById(id) {
  return operatingRooms.find((room) => room.id === id) || null
}

export function getAvailableRooms() {
  return operatingRooms.filter((room) => room.availability)
}
