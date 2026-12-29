import { getClockTime, getDayKey, sortByTime } from './dates.js'
import { getDoneTimes } from './storage.js'
import { getWords, hasMedicineWord } from './words.js'

// A routine is shown as "Now" for this many minutes after its time.
const NOW_MINUTES = 60

// "09:30" becomes 570
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// How many minutes ago a time today was. Below 0 means it is still to come.
export function getMinutesSince(time, now) {
  return toMinutes(getClockTime(now)) - toMinutes(time)
}

// The title is checked too, because a family may not choose the medicine picture.
function isMedicine({ icon, title }) {
  return icon === 'medicine' || hasMedicineWord(getWords(title))
}

// Says what to show for today. "kind" is one of:
// 'empty'   there are no routines
// 'allDone' every routine is done
// 'now'     "routine" started in the last 60 minutes and is not done
// 'next'    "routine" comes later today
// 'left'    nothing comes later, but some routines are not done
// "lateMedicines" are more than 60 minutes late. The person must ask the family
// about these, so they are never shown as "Now".
export function getDayState({ routines, done }, now) {
  const doneTimes = getDoneTimes(done, getDayKey(now))
  const notDone = sortByTime(routines).filter((routine) => !doneTimes[routine.id])
  const minutesSince = (routine) => getMinutesSince(routine.time, now)

  const lateMedicines = notDone.filter(
    (routine) => isMedicine(routine) && minutesSince(routine) > NOW_MINUTES,
  )
  if (routines.length === 0) return { kind: 'empty', lateMedicines }
  if (notDone.length === 0) return { kind: 'allDone', lateMedicines }

  const current = notDone.find(
    (routine) => minutesSince(routine) >= 0 && minutesSince(routine) <= NOW_MINUTES,
  )
  if (current) return { kind: 'now', routine: current, lateMedicines }

  const later = notDone.find((routine) => minutesSince(routine) < 0)
  if (later) return { kind: 'next', routine: later, lateMedicines }

  return { kind: 'left', lateMedicines }
}
