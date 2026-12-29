import { RoutineIcon, TickIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime } from '../lib/dates.js'
import { useDay } from '../lib/useDay.js'

export default function MyDay() {
  const { t } = useLanguage()
  const { routines, doneTimes, next, markDone, undo } = useDay()

  return (
    <>
      <TitleBar title={t('myDay')} readText={getDayText(routines, doneTimes, t)} />

      {routines.length === 0 && (
        <p className="card">{t('nothingEnjoy')}</p>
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

function getDayText(routines, doneTimes, t) {
  if (routines.length === 0) return t('nothingEnjoy')
  const lines = routines.map(({ id, time, title }) => {
    const doneText = doneTimes[id] ? ` ${t('doneAt', { time: formatTime(doneTimes[id], t) })}${t('fullStop')}` : ''
    return `${formatTime(time, t)}, ${title}.${doneText}`
  })
  return `${t('thisIsYourDay')} ${lines.join(' ')}`
}

// Done routines are slim and green. The next one is larger, with a solid button.
function RoutineItem({ routine, doneTime, isNext, onDone, onUndo }) {
  const { t } = useLanguage()
  const look = doneTime ? 'routine-done' : isNext ? 'routine-next' : ''
  const time = formatTime(routine.time, t)

  return (
    <li className={`card routine ${look}`}>
      <span className="card-icon">
        {doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}
      </span>
      <div>
        {!doneTime && (
          <p className="routine-time">{isNext ? t('nextTime', { time }) : time}</p>
        )}
        <h2>{routine.title}</h2>
        <p className="routine-status" role="status">
          {doneTime && t('doneAt', { time: formatTime(doneTime, t) })}
        </p>
      </div>

      {/* The same button changes from "I did this" to "Undo", so keyboard focus stays on it. */}
      <button
        type="button"
        className={isNext ? 'button' : 'button button-outline'}
        aria-label={`${doneTime ? t('undo') : t('iDidThis')}: ${routine.title}`}
        onClick={doneTime ? onUndo : onDone}
      >
        {doneTime ? t('undo') : t('iDidThis')}
      </button>
    </li>
  )
}
