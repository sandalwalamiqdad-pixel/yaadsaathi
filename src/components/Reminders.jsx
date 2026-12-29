import { formatTime, getDayKey, sortByTime } from '../lib/dates.js'
import { getCalendarFileLink, getGoogleCalendarLink, getReminderLink } from '../lib/reminders.js'
import { getDoneTimes } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'
import Section from './Section.jsx'

// Phone reminders for each routine, with a short guide on how to set them up.
export default function Reminders({ routines, done, personName }) {
  const now = useNow()
  const doneTimes = getDoneTimes(done, getDayKey(now))

  return (
    <Section title="Phone reminders" detail="Calendar and WhatsApp">
      <h3>How to set up</h3>
      <ol className="steps">
        <li>Open this page on the person's phone.</li>
        <li>Tap "Add to phone calendar" for each routine, then save it in the calendar.</li>
        <li>In the calendar, check that the time is right and the alert is on. Make sure the sound is loud enough.</li>
        <li>In the browser menu, choose "Add to Home screen" so YaadSaathi is easy to open.</li>
      </ol>
      <p className="message">
        Changing or deleting a routine here does not change the calendar reminder. Please change it in the calendar too.
      </p>

      {routines.length === 0 && <p>Add a routine first, then set its reminder here.</p>}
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
      <p className="small-text">
        "Calendar file" is for other calendars, like the one on an iPhone. This page only knows what was marked as done on this device.
      </p>
    </Section>
  )
}

function ReminderRow({ routine, isDone, personName, now }) {
  const siteUrl = window.location.origin

  return (
    <li>
      <p className="editor-name">{routine.title}</p>
      <p className="small-text">
        {formatTime(routine.time)}, {isDone ? 'done today' : 'not done yet'}
      </p>
      <div className="small-buttons">
        <a
          className="button"
          href={getGoogleCalendarLink(routine, now, siteUrl)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Add to phone calendar: ${routine.title}`}
        >
          Add to phone calendar
        </a>
        <a
          className="button button-outline"
          href={getCalendarFileLink(routine, now, siteUrl)}
          download="yaadsaathi-reminder.ics"
          aria-label={`Calendar file (.ics): ${routine.title}`}
        >
          Calendar file (.ics)
        </a>
        {!isDone && (
          <a
            className="button button-outline"
            href={getReminderLink(routine, personName, siteUrl)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Send reminder on WhatsApp: ${routine.title}`}
          >
            Send reminder on WhatsApp
          </a>
        )}
      </div>
    </li>
  )
}
