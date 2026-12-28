import { formatTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getDoneTimes } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'
import { TickIcon } from './Icons.jsx'

export default function TodaySummary({ routines, done }) {
  const doneTimes = getDoneTimes(done, getDayKey(useNow()))
  const sorted = sortByTime(routines)
  const doneRoutines = sorted.filter((routine) => doneTimes[routine.id])
  const otherRoutines = sorted.filter((routine) => !doneTimes[routine.id])

  return (
    <section className="card">
      <h2>Today's summary</h2>
      <div className="summary">
        <div className="summary-done">
          <h3><TickIcon /> Done: {doneRoutines.length}</h3>
          <ul>
            {doneRoutines.map((routine) => (
              <li key={routine.id}>{routine.title}, {formatTime(doneTimes[routine.id])}</li>
            ))}
          </ul>
        </div>
        <div className="summary-not-done">
          <h3>Not done yet: {otherRoutines.length}</h3>
          <ul>
            {otherRoutines.map((routine) => (
              <li key={routine.id}>{routine.title}, {formatTime(routine.time)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
