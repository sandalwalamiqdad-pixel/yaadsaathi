import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarIcon, FamilyIcon, MusicIcon, PhoneIcon } from '../components/Icons.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import { formatTime, getLongDate, getPartOfDay, getWeekday } from '../lib/dates.js'
import { getNextRoutine } from '../lib/routines.js'
import { loadData } from '../lib/storage.js'
import { useNow } from '../lib/useNow.js'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function Today() {
  const now = useNow()
  const [data] = useState(loadData)
  usePageTitle('Today')

  const next = getNextRoutine(data, now)
  const nextText = next
    ? `Next: ${next.title}, ${formatTime(next.time)}`
    : 'Nothing more is planned for today'

  return (
    <>
      <section className="hero">
        <div className="hero-sky">
          <h1>
            <span className="hero-intro">Today is</span>{' '}
            <span className="hero-weekday">{getWeekday(now)}</span>
          </h1>
          <p className="hero-date">{getLongDate(now)}</p>
          <p className="hero-part">It is {getPartOfDay(now)}</p>
        </div>
        <p className="hero-next">{nextText}</p>
      </section>

      <nav className="tiles" aria-label="Main choices">
        <Link to="/day" className="tile tile-day">
          <span className="tile-icon"><CalendarIcon /></span>
          My Day
        </Link>
        <Link to="/family" className="tile tile-family">
          <span className="tile-icon"><FamilyIcon /></span>
          My Family
        </Link>
        <Link to="/music" className="tile tile-music">
          <span className="tile-icon"><MusicIcon /></span>
          Music
        </Link>
        <Link to="/help" className="tile tile-help">
          <span className="tile-icon"><PhoneIcon /></span>
          I need help
        </Link>
      </nav>

      <ReadAloud
        text={`Today is ${getWeekday(now)}, ${getLongDate(now)}. It is ${getPartOfDay(now)}. ${nextText}.`}
      />
    </>
  )
}
