import { useState } from 'react'
import { CalendarIcon, RoutineIcon, TickIcon } from '../components/Icons.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { formatTime, getClockTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getNextRoutine } from '../lib/routines.js'
import { getDoneTimes, loadData, saveData } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'

export default function MyDay() {
  const now = useNow()
  const [data, setData] = useState(loadData)

  const routines = sortByTime(data.routines)
  // This is empty again as soon as the day changes.
  const doneTimes = getDoneTimes(data.done, getDayKey(now))
  const nextId = getNextRoutine(data, now)?.id

  function markDone(id) {
    const clickedAt = new Date()
    const today = getDayKey(clickedAt)
    const times = { ...getDoneTimes(data.done, today), [id]: getClockTime(clickedAt) }
    setData({ ...data, done: { date: today, times } })
    saveData({ done: { date: today, times } })
  }

  function undo(id) {
    const times = { ...doneTimes }
    delete times[id]
    const done = { date: getDayKey(now), times }
    setData({ ...data, done })
    saveData({ done })
  }

  return (
    <>
      <ReadAloud text={getDayText(routines, doneTimes)} />
      <TitleBar theme="day" icon={<CalendarIcon />} title="My Day" />

      {routines.length === 0 && (
        <p className="card">Nothing is planned for today. Enjoy your day.</p>
      )}

      <ul className="timeline">
        {routines.map((routine) => (
          <RoutineItem
            key={routine.id}
            routine={routine}
            doneTime={doneTimes[routine.id]}
            isNext={routine.id === nextId}
            onDone={() => markDone(routine.id)}
            onUndo={() => undo(routine.id)}
          />
        ))}
      </ul>
    </>
  )
}

function getDayText(routines, doneTimes) {
  if (routines.length === 0) return 'Nothing is planned for today. Enjoy your day.'
  const lines = routines.map(({ id, time, title }) => {
    const doneText = doneTimes[id] ? ` Done at ${formatTime(doneTimes[id])}.` : ''
    return `${formatTime(time)}, ${title}.${doneText}`
  })
  return `This is your day. ${lines.join(' ')}`
}

// Done routines are slim and green. The next one is large, with a solid button.
function RoutineItem({ routine, doneTime, isNext, onDone, onUndo }) {
  const look = doneTime ? 'routine-done' : isNext ? 'routine-next' : ''

  return (
    <li className={`routine ${look}`}>
      <span className="routine-icon">
        {doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}
      </span>
      <div className="routine-card">
        <div className="routine-text">
          {!doneTime && (
            <p className="routine-time">{isNext && 'Next: '}{formatTime(routine.time)}</p>
          )}
          <h2>{routine.title}</h2>
          <p className="routine-status" role="status">
            {doneTime && `Done at ${formatTime(doneTime)}`}
          </p>
        </div>

        {/* The same button changes from "I did this" to "Undo", so keyboard focus stays on it. */}
        <button
          type="button"
          className={isNext ? 'button' : 'button button-outline'}
          aria-label={`${doneTime ? 'Undo' : 'I did this'}: ${routine.title}`}
          onClick={doneTime ? onUndo : onDone}
        >
          {doneTime ? 'Undo' : 'I did this'}
        </button>
      </div>
    </li>
  )
}
