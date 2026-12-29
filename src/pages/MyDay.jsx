import { RoutineIcon, TickIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { formatTime } from '../lib/dates.js'
import { useDay } from '../lib/useDay.js'

export default function MyDay() {
  const { routines, doneTimes, next, markDone, undo } = useDay()

  return (
    <>
      <TitleBar title="My Day" readText={getDayText(routines, doneTimes)} />

      {routines.length === 0 && (
        <p className="card">Nothing is planned for today. Enjoy your day.</p>
      )}

      <ul className="list">
        {routines.map((routine) => (
          <RoutineItem
            key={routine.id}
            routine={routine}
            doneTime={doneTimes[routine.id]}
            isNext={routine.id === next?.id}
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

// Done routines are slim and green. The next one is larger, with a solid button.
function RoutineItem({ routine, doneTime, isNext, onDone, onUndo }) {
  const look = doneTime ? 'routine-done' : isNext ? 'routine-next' : ''

  return (
    <li className={`card routine ${look}`}>
      <span className="card-icon">
        {doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}
      </span>
      <div>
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
    </li>
  )
}
