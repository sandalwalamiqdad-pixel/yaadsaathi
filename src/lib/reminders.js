// Makes the calendar and WhatsApp reminders for one routine.
// "siteUrl" is the address of this website, for example https://example.com
import { formatTime, getClockTime, getDayKey } from './dates.js'
import { getWhatsAppLink } from './links.js'

const REMINDER_MINUTES = 15
const EVERY_DAY = 'RRULE:FREQ=DAILY'

function getDayLink(siteUrl) {
  return `${siteUrl}/day`
}

function getDetails(siteUrl) {
  return `A gentle reminder from YaadSaathi. Open your day: ${getDayLink(siteUrl)}`
}

// Example: "20261229T080000". There is no time zone in it, so 8:00 am
// always means 8:00 am on the clock of the person's phone.
function getCalendarTime(date) {
  const day = getDayKey(date).replaceAll('-', '')
  const time = getClockTime(date).replace(':', '')
  return `${day}T${time}00`
}

function getStartAndEnd(routine, now) {
  const [hours, minutes] = routine.time.split(':').map(Number)
  const day = [now.getFullYear(), now.getMonth(), now.getDate()]
  return {
    start: getCalendarTime(new Date(...day, hours, minutes)),
    end: getCalendarTime(new Date(...day, hours, minutes + REMINDER_MINUTES)),
  }
}

export function getGoogleCalendarLink(routine, now, siteUrl) {
  const { start, end } = getStartAndEnd(routine, now)
  const details = new URLSearchParams({
    action: 'TEMPLATE',
    text: routine.title,
    dates: `${start}/${end}`,
    recur: EVERY_DAY,
    details: getDetails(siteUrl),
  })
  return `https://calendar.google.com/calendar/render?${details}`
}

// Some characters have a special meaning in .ics files.
function escapeText(text) {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
}

// Lines in .ics files may have at most 75 bytes. A longer line continues on
// the next line, after a space.
function foldLine(line) {
  const encoder = new TextEncoder()
  let result = ''
  let size = 0
  for (const character of line) {
    const characterSize = encoder.encode(character).length
    if (size + characterSize > 74) {
      result += '\r\n '
      size = 1
    }
    result += character
    size += characterSize
  }
  return result
}

// The .ics file works with other calendars, like the one on an iPhone.
export function getCalendarFile(routine, now, siteUrl) {
  const { start, end } = getStartAndEnd(routine, now)
  const title = escapeText(routine.title)
  const madeAt = `${now.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YaadSaathi//Reminders//EN',
    'BEGIN:VEVENT',
    `UID:${routine.id}@yaadsaathi`,
    `DTSTAMP:${madeAt}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    EVERY_DAY,
    `SUMMARY:${title}`,
    `DESCRIPTION:${escapeText(getDetails(siteUrl))}`,
    `URL:${getDayLink(siteUrl)}`,
    // Shows an alert exactly when the routine starts.
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

export function getCalendarFileLink(routine, now, siteUrl) {
  const file = getCalendarFile(routine, now, siteUrl)
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(file)}`
}

export function getReminderMessage(routine, personName, siteUrl) {
  return (
    `Hello ${personName}. This is a gentle reminder for today: ` +
    `${routine.title}, ${formatTime(routine.time)}. ` +
    `You can see your day here: ${getDayLink(siteUrl)} With love from your family.`
  )
}

export function getReminderLink(routine, personName, siteUrl) {
  return getWhatsAppLink(getReminderMessage(routine, personName, siteUrl))
}
