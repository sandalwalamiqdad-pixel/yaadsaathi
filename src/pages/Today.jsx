import { Link } from 'react-router-dom'
import NextCard from '../components/NextCard.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import { DaySoftIcon, FamilySoftIcon, HelpSoftIcon, MusicSoftIcon } from '../components/SoftIcons.jsx'
import { formatTime, getLongDate, getPartOfDay, getWeekday } from '../lib/dates.js'
import { useDay } from '../lib/useDay.js'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function Today() {
  const day = useDay()
  const { now, next } = day
  usePageTitle('Today')

  const nextText = next
    ? `Next: ${next.title}, ${formatTime(next.time)}.`
    : 'Nothing more is planned for today.'

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>
            <span className="hero-intro">Today is</span>{' '}
            <span className="hero-weekday">{getWeekday(now)}</span>
          </h1>
          <p className="hero-date">{getLongDate(now)}</p>
          <p className="hero-part">It is {getPartOfDay(now)}</p>
        </div>
        <img
          src="/images/home-together.svg"
          alt="Drawing of an older man and his daughter sitting together at home"
          width="360"
          height="230"
        />
      </section>

      <NextCard day={day} />

      <nav className="tiles" aria-label="Main choices">
        <Link to="/day" className="tile tile-day">
          <DaySoftIcon />
          My Day
        </Link>
        <Link to="/family" className="tile tile-family">
          <FamilySoftIcon />
          My Family
        </Link>
        <Link to="/music" className="tile tile-music">
          <MusicSoftIcon />
          Music
        </Link>
        <Link to="/help" className="tile tile-help">
          <HelpSoftIcon />
          I need help
        </Link>
      </nav>

      <ReadAloud
        text={`Today is ${getWeekday(now)}, ${getLongDate(now)}. It is ${getPartOfDay(now)}. ${nextText}`}
      />
    </>
  )
}
