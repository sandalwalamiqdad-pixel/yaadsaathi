// "locale" is 'en-IN' or 'hi-IN'.
export function getWeekday(date, locale) {
  return date.toLocaleDateString(locale, { weekday: 'long' })
}

// Example: "29 December 2026" or "29 दिसंबर 2026"
export function getLongDate(date, locale) {
  const month = date.toLocaleDateString(locale, { month: 'long' })
  return `${date.getDate()} ${month} ${date.getFullYear()}`
}

export function getPartOfDay(date) {
  return getPartOfHour(date.getHours())
}

function getPartOfHour(hour) {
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

// Turns "17:00" into "5:00 pm" or "शाम 5:00 बजे"
export function formatTime(time, t) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  const part = hour < 5 ? 'early' : getPartOfHour(hour)
  return t(`time_${part}`, { time: `${hour % 12 || 12}:${minutes}` })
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
