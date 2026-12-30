import { useState } from 'react'
import { RoutineIcon, TickIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime } from '../lib/dates.js'
import { useDay } from '../lib/useDay.js'

export default function MyDay() {
  const { t } = useLanguage()
  const { routines, doneTimes, kind, routine: nextRoutine, lateMedicines, markDone, undo } = useDay()

  return (
    <>
      <TitleBar title={t('myDay')} readText={getDayText(routines, doneTimes, lateMedicines, t)} />

      {routines.length === 0 && (
        <p className="card">{t('nothingEnjoy')}</p>
      )}

      <ul className="list">
        {routines.map((routine) => (
          <RoutineItem
            key={routine.id}
            routine={routine}
            doneTime={doneTimes[routine.id]}
            isNext={routine.id === nextRoutine?.id}
            isNow={kind === 'now'}
            isLateMedicine={lateMedicines.includes(routine)}
            onDone={() => markDone(routine.id)}
            onUndo={() => undo(routine.id)}
          />
        ))}
      </ul>
    </>
  )
}

function getDayText(routines, doneTimes, lateMedicines, t) {
  if (routines.length === 0) return t('nothingEnjoy')
  const lines = routines.map((routine) => {
    const { id, time, title } = routine
    if (lateMedicines.includes(routine)) return `${formatTime(time, t)}, ${t('askBeforeTaking', { title })}`
    const doneText = doneTimes[id] ? ` ${t('doneAt', { time: formatTime(doneTimes[id], t) })}${t('fullStop')}` : ''
    return `${formatTime(time, t)}, ${title}.${doneText}`
  })
  return `${t('thisIsYourDay')} ${lines.join(' ')}`
}

// Done routines are slim and green. The one for now or next is larger, with a
// solid button. A late medicine asks the person to check with their family.
function RoutineItem({ routine, doneTime, isNext, isNow, isLateMedicine, onDone, onUndo }) {
  const { t } = useLanguage()
  // True from the tap until the short fade ends, so nothing fades when the page opens.
  const [isJustDone, setIsJustDone] = useState(false)
  const look = doneTime ? 'routine-done' : isNext ? 'routine-next' : ''
  const time = formatTime(routine.time, t)

  function handleClick() {
    setIsJustDone(!doneTime)
    if (doneTime) onUndo()
    else onDone()
  }

  return (
    <li
      className={`card routine ${look}${doneTime && isJustDone ? ' just-done' : ''}`}
      onAnimationEnd={() => setIsJustDone(false)}
    >
      <span className="card-icon">
        {doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}
      </span>
      <div>
        {!doneTime && (
          <p className="routine-time">{isNext ? t(isNow ? 'nowTime' : 'nextTime', { time }) : time}</p>
        )}
        <h2>{routine.title}</h2>
        {isLateMedicine && <p className="ask-family">{t('askFamilyFirst')}</p>}
        <p className="routine-status" role="status">
          {doneTime && t('doneAt', { time: formatTime(doneTime, t) })}
        </p>
      </div>

      {/* The same button changes from "I did this" to "Undo", so keyboard focus stays on it. */}
      <button
        type="button"
        className={isNext ? 'button' : 'button button-outline'}
        aria-label={`${doneTime ? t('undo') : t('iDidThis')}: ${routine.title}`}
        onClick={handleClick}
      >
        {doneTime ? t('undo') : t('iDidThis')}
      </button>
    </li>
  )
}
