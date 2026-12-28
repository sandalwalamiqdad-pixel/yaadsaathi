export function getWeekday(date) {
  return date.toLocaleDateString('en-IN', { weekday: 'long' })
}

// Example: "29 December 2026"
export function getLongDate(date) {
  const month = date.toLocaleDateString('en-IN', { month: 'long' })
  return `${date.getDate()} ${month} ${date.getFullYear()}`
}

export function getPartOfDay(date) {
  const hour = date.getHours()
  if (hour >= 5 && hour <= 11) return 'morning'
  if (hour >= 12 && hour <= 16) return 'afternoon'
  if (hour >= 17 && hour <= 20) return 'evening'
  return 'night'
}

// Example: "2026-12-29", using the device's own time zone.
export function getDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Turns "17:00" into "5:00 pm"
export function formatTime(time) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? 'am' : 'pm'}`
}

// Gives the time of a date as "17:00"
export function getClockTime(date) {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function sortByTime(routines) {
  return [...routines].sort((a, b) => a.time.localeCompare(b.time))
}
