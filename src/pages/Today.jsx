import { Link } from 'react-router-dom'
import NextCard from '../components/NextCard.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import { DaySoftIcon, FamilySoftIcon, HelpSoftIcon, MusicSoftIcon } from '../components/SoftIcons.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'
import { formatTime, getLongDate, getPartOfDay, getWeekday } from '../lib/dates.js'
import { useDay } from '../lib/useDay.js'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function Today() {
  const { t } = useLanguage()
  const day = useDay()
  const { now, next } = day
  usePageTitle(t('today'))

  const weekday = getWeekday(now, t('locale'))
  const date = getLongDate(now, t('locale'))
  const partOfDay = t(`partOfDay_${getPartOfDay(now)}`)

  const nextText = next
    ? t('readNext', { title: next.title, time: formatTime(next.time, t) })
    : t('nothingMore')

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>
            <span className="hero-intro">{t('todayIs')}</span>{' '}
            <span className="hero-weekday">{weekday}</span>
          </h1>
          <p className="hero-date">{date}</p>
          <p className="hero-part">{partOfDay}</p>
        </div>
        <img
          src="/images/home-together.svg"
          alt={t('homeDrawing')}
          width="360"
          height="230"
        />
      </section>

      <NextCard day={day} />

      <nav className="tiles" aria-label={t('mainChoices')}>
        <Link to="/day" className="tile tile-day">
          <DaySoftIcon />
          {t('myDay')}
        </Link>
        <Link to="/family" className="tile tile-family">
          <FamilySoftIcon />
          {t('myFamily')}
        </Link>
        <Link to="/music" className="tile tile-music">
          <MusicSoftIcon />
          {t('music')}
        </Link>
        <Link to="/help" className="tile tile-help">
          <HelpSoftIcon />
          {t('iNeedHelp')}
        </Link>
      </nav>

      <ReadAloud text={`${t('readToday', { weekday, date, partOfDay })} ${nextText}`} />
    </>
  )
}
