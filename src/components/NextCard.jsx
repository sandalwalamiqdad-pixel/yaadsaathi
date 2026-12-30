import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime } from '../lib/dates.js'
import { getMinutesSince } from '../lib/routines.js'
import { RoutineIcon, TickIcon } from './Icons.jsx'

// How long a routine stays on the card with "Undo" after "I did this".
const UNDO_MINUTES = 5

// What to do now or next, on the Today page. After "I did this" the same routine
// stays here with "Undo" for a few minutes, so a second tap can never mark
// another routine by mistake.
export default function NextCard({ day }) {
  const { t } = useLanguage()
  const { now, routines, doneTimes, kind, lateMedicines, markDone, undo } = day
  const [tappedId, setTappedId] = useState(null)
  // True from the tap until the short fade ends, so nothing fades when the page opens.
  const [isJustDone, setIsJustDone] = useState(false)

  const tapped = routines.find(({ id }) =>
    id === tappedId && doneTimes[id] && getMinutesSince(doneTimes[id], now) < UNDO_MINUTES)
  const routine = tapped || day.routine

  const askFamily = lateMedicines.map(({ id, title }) => (
    <p key={id} className="ask-family">{t('askBeforeTaking', { title })}</p>
  ))

  if (!routine) {
    return (
      <section className="card next-card">
        <h2>{kind === 'allDone' ? t('done') : t('today')}</h2>
        {kind === 'empty' && <p>{t('nothingEnjoy')}</p>}
        {kind === 'allDone' && <p>{t('allDone')}</p>}
        {kind === 'left' && (
          <>
            <p>{t('stillOnList')}</p>
            <Link to="/day" className="button">{t('seeMyDay')}</Link>
          </>
        )}
        {askFamily}
      </section>
    )
  }

  const doneTime = doneTimes[routine.id]

  function handleClick() {
    setIsJustDone(!doneTime)
    if (doneTime) {
      undo(routine.id)
    } else {
      setTappedId(routine.id)
      markDone(routine.id)
    }
  }

  return (
    <section
      className={`card next-card${doneTime ? ' next-card-done' : ''}${doneTime && isJustDone ? ' just-done' : ''}`}
      onAnimationEnd={() => setIsJustDone(false)}
    >
      <span className="card-icon">{doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}</span>
      <div>
        <h2>{doneTime ? t('done') : t(kind)}</h2>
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
      {askFamily}
    </section>
  )
}
