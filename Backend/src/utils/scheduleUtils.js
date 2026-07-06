export function sortSchedulesByDateAndTime(schedules) {
  return [...schedules].sort((first, second) => {
    const dateComparison = first.date.localeCompare(second.date)
    if (dateComparison !== 0) {
      return dateComparison
    }

    return first.timeSlot.start.localeCompare(second.timeSlot.start)
  })
}

export function mergeSchedule(existingSchedule, updates) {
  return {
    ...existingSchedule,
    ...updates,
    updatedAt: new Date().toISOString(),
  }
}
