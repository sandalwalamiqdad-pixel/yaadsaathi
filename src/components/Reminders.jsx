import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getCalendarFileLink, getGoogleCalendarLink, getReminderLink } from '../lib/reminders.js'
import { getDoneTimes } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'
import { BellIcon } from './Icons.jsx'
import Section from './Section.jsx'

// Phone reminders for each routine, with a short guide on how to set them up.
export default function Reminders({ routines, done, personName }) {
  const { t } = useLanguage()
  const now = useNow()
  const doneTimes = getDoneTimes(done, getDayKey(now))

  return (
    <Section title={t('reminders')} detail={t('remindersDetail')} icon={<BellIcon />}>
      <h3>{t('howToSetUp')}</h3>
      <ol className="steps">
        <li>{t('setUpStep1')}</li>
        <li>{t('setUpStep2')}</li>
        <li>{t('setUpStep3')}</li>
        <li>{t('setUpStep4')}</li>
      </ol>
      <p className="message">{t('remindersNote')}</p>

      {routines.length === 0 && <p>{t('remindersEmpty')}</p>}
      <ul className="editor-list">
        {sortByTime(routines).map((routine) => (
          <ReminderRow
            key={routine.id}
            routine={routine}
            isDone={Boolean(doneTimes[routine.id])}
            personName={personName}
            now={now}
          />
        ))}
      </ul>
      <p className="small-text">{t('remindersFileNote')}</p>
    </Section>
  )
}

function ReminderRow({ routine, isDone, personName, now }) {
  const { t } = useLanguage()
  const siteUrl = window.location.origin
  const time = formatTime(routine.time, t)

  return (
    <li>
      <p className="editor-name">{routine.title}</p>
      <p className="small-text">{isDone ? t('doneToday', { time }) : t('notDoneYet', { time })}</p>
      <div className="small-buttons">
        <a
          className="button"
          href={getGoogleCalendarLink(routine, now, siteUrl, t)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('addToCalendar')}: ${routine.title}`}
        >
          {t('addToCalendar')}
        </a>
        <a
          className="button button-outline"
          href={getCalendarFileLink(routine, now, siteUrl, t)}
          download="yaadsaathi-reminder.ics"
          aria-label={`${t('calendarFile')}: ${routine.title}`}
        >
          {t('calendarFile')}
        </a>
        {!isDone && (
          <a
            className="button button-outline"
            href={getReminderLink(routine, personName, siteUrl, t)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t('sendReminder')}: ${routine.title}`}
          >
            {t('sendReminder')}
          </a>
        )}
      </div>
    </li>
  )
}
