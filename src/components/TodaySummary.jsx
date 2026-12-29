import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getDoneTimes } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'
import { RoutineIcon, TickIcon } from './Icons.jsx'

// Today at a glance for the caregiver, from the routines saved on this device.
export default function TodaySummary({ routines, done }) {
  const { t } = useLanguage()
  const doneTimes = getDoneTimes(done, getDayKey(useNow()))
  const sorted = sortByTime(routines)
  const doneCount = sorted.filter((routine) => doneTimes[routine.id]).length

  if (sorted.length === 0) {
    return <p className="card">{t('noRoutinesAddBelow')}</p>
  }

  return (
    <section className="card">
      <h2>{t('doneCount', { done: doneCount, total: sorted.length })}</h2>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${(doneCount / sorted.length) * 100}%` }} />
      </div>
      <ul className="summary">
        {sorted.map((routine) => {
          const doneTime = doneTimes[routine.id]
          return (
            <li key={routine.id} className={doneTime ? 'summary-done' : ''}>
              <span className="card-icon">{doneTime ? <TickIcon /> : <RoutineIcon name={routine.icon} />}</span>
              <div>
                <p className="editor-name">{routine.title}</p>
                <p className="small-text">
                  {doneTime ? t('doneAt', { time: formatTime(doneTime, t) }) : t('notDoneYet', { time: formatTime(routine.time, t) })}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
