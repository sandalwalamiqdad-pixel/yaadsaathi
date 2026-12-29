import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime } from '../lib/dates.js'
import { RoutineIcon, TickIcon } from './Icons.jsx'

// The next routine on the Today page. After "I did this" the same routine stays
// here with "Undo", so a second tap can never mark another routine by mistake.
export default function NextCard({ day }) {
  const { t } = useLanguage()
  const { routines, doneTimes, next, markDone, undo } = day
  const [tappedId, setTappedId] = useState(null)

  const tapped = routines.find((routine) => routine.id === tappedId && doneTimes[routine.id])
  const routine = tapped || next

  if (!routine) {
    return (
      <section className="card next-card">
        <h2>{t('next')}</h2>
        <p>{t('nothingMore')}</p>
      </section>
    )
  }

  const doneTime = doneTimes[routine.id]

  function handleClick() {
    if (doneTime) {
      undo(routine.id)
    } else {
      setTappedId(routine.id)
      markDone(routine.id)
    }
  }

  return (
    <section className={doneTime ? 'card next-card next-card-done' : 'card next-card'}>
      <span className="card-icon">{doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}</span>
      <div>
        <h2>{doneTime ? t('done') : t('next')}</h2>
        <p className="next-title">{routine.title}</p>
        <p role="status">
          {doneTime ? t('doneAt', { time: formatTime(doneTime, t) }) : t('atTime', { time: formatTime(routine.time, t) })}
        </p>
      </div>
      <button
        type="button"
        className={doneTime ? 'button button-outline' : 'button'}
        aria-label={`${doneTime ? t('undo') : t('iDidThis')}: ${routine.title}`}
        onClick={handleClick}
      >
        {doneTime ? t('undo') : t('iDidThis')}
      </button>
    </section>
  )
}
