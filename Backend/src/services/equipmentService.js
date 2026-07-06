import { equipment } from '../data/index.js'

export function getEquipment() {
  return equipment
}

export function getEquipmentByName(name) {
  return equipment.find((item) => item.name === name) || null
}
