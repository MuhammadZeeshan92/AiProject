export default class Equipment {
  constructor({ id, name, availability, roomId = null }) {
    this.id = id
    this.name = name
    this.availability = availability
    this.roomId = roomId
  }
}
