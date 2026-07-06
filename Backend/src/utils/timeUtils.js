export function parseTimeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatMinutesToTime(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function addMinutesToTime(timeString, minutesToAdd) {
  return formatMinutesToTime(parseTimeToMinutes(timeString) + minutesToAdd)
}

export function createTimeSlots(startTime, endTime, slotLengthMinutes = 30, stepMinutes = 30) {
  const slots = []
  let currentMinutes = parseTimeToMinutes(startTime)
  const endMinutes = parseTimeToMinutes(endTime)

  while (currentMinutes + slotLengthMinutes <= endMinutes) {
    const nextMinutes = currentMinutes + slotLengthMinutes
    slots.push({
      start: formatMinutesToTime(currentMinutes),
      end: formatMinutesToTime(nextMinutes),
      label: `${formatMinutesToTime(currentMinutes)}-${formatMinutesToTime(nextMinutes)}`,
    })
    currentMinutes += stepMinutes
  }

  return slots
}

export function overlaps(firstStart, firstEnd, secondStart, secondEnd) {
  const startA = parseTimeToMinutes(firstStart)
  const endA = parseTimeToMinutes(firstEnd)
  const startB = parseTimeToMinutes(secondStart)
  const endB = parseTimeToMinutes(secondEnd)
  return Math.max(startA, startB) < Math.min(endA, endB)
}
