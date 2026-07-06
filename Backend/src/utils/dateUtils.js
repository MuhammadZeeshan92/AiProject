export function normalizeDate(dateValue) {
  if (!dateValue) {
    return ''
  }

  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toISOString().slice(0, 10)
}

export function isSameDay(firstDate, secondDate) {
  return normalizeDate(firstDate) === normalizeDate(secondDate)
}

export function getNextBusinessDate() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return normalizeDate(date)
}
