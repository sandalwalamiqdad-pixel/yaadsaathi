import { useState } from 'react'
import { CalendarIcon, RoutineIcon, TickIcon } from '../components/Icons.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { formatTime, getClockTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getDoneTimes, loadData, saveData } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'

export default function MyDay() {
  const now = useNow()
  const [data, setData] = useState(loadData)

  const routines = sortByTime(data.routines)
  // This is empty again as soon as the day changes.
  const doneTimes = getDoneTimes(data.done, getDayKey(now))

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
      <TitleBar theme="day" icon={<CalendarIcon />} title="My Day" />
      <ReadAloud text={getDayText(routines, doneTimes)} />

      {routines.length === 0 && (
        <p className="card">Nothing is planned for today. Enjoy your day.</p>
      )}

      <ul className="list">
        {routines.map((routine) => (
          <RoutineCard
            key={routine.id}
            routine={routine}
            doneTime={doneTimes[routine.id]}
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

function RoutineCard({ routine, doneTime, onDone, onUndo }) {
  return (
    <li className={doneTime ? 'card routine routine-done' : 'card routine'}>
      <span className="routine-icon">
        <RoutineIcon name={routine.icon} />
      </span>
      <div className="routine-text">
        <h2>{formatTime(routine.time)}</h2>
        <p>{routine.title}</p>
      </div>

      {/* The same button changes from "I did this" to "Undo", so keyboard focus stays on it. */}
      <div className="routine-action">
        <p className="routine-status" role="status">
          {doneTime && (
            <>
              <TickIcon />
              Done at {formatTime(doneTime)}
            </>
          )}
        </p>
        <button
          type="button"
          className={doneTime ? 'button button-outline' : 'button'}
          aria-label={`${doneTime ? 'Undo' : 'I did this'}: ${routine.title}`}
          onClick={doneTime ? onUndo : onDone}
        >
          {doneTime ? 'Undo' : 'I did this'}
        </button>
      </div>
    </li>
  )
}
