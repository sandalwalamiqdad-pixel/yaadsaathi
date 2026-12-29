import { getClockTime, getDayKey, sortByTime } from './dates.js'
import { getDoneTimes } from './storage.js'

// The first routine that is still to come today and is not done yet.
export function getNextRoutine({ routines, done }, now) {
  const doneTimes = getDoneTimes(done, getDayKey(now))
  return sortByTime(routines).find(
    (routine) => routine.time >= getClockTime(now) && !doneTimes[routine.id],
  )
}
