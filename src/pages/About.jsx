import { Link } from 'react-router-dom'
import { CalendarIcon, FamilyIcon, PhoneIcon, TickIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'

// The words are in src/i18n/en.js and hi.js.
const helps = [
  { title: 'aboutDay', icon: <CalendarIcon /> },
  { title: 'aboutRoutine', icon: <TickIcon /> },
  { title: 'aboutFamily', icon: <FamilyIcon /> },
  { title: 'aboutHelp', icon: <PhoneIcon /> },
]

// These must stay true. If saving or connecting changes, change them too.
const dataFacts = ['aboutDataPhone', 'aboutDataOnline', 'aboutDataAI', 'aboutDataLink', 'aboutDataPrototype']

export default function About() {
  const { t } = useLanguage()

  return (
    <>
      <TitleBar title={t('aboutTitle')} />
      <p>{t('aboutIntro')}</p>
      <img className="photo" src="/photos/support.webp" alt={t('photoChai')} width="1200" height="675" />

      <section className="card">
        <h2>{t('aboutWhy')}</h2>
        <p>{t('aboutWhyText')}</p>
      </section>

      <h2>{t('aboutHow')}</h2>
      <ul className="list list-two-columns summary">
        {helps.map((help) => (
          <li key={help.title} className="card">
            <span className="card-icon">{help.icon}</span>
            <h3>{t(help.title)}</h3>
          </li>
        ))}
      </ul>

      <section className="card">
        <h2>{t('aboutData')}</h2>
        <ul className="list">
          {dataFacts.map((fact) => <li key={fact}>{t(fact)}</li>)}
        </ul>
      </section>

      <section className="card">
        <h2>{t('aboutLimits')}</h2>
        <p>{t('aboutLimitsText')}</p>
      </section>

      <section className="card">
        <h2>{t('aboutMaker')}</h2>
        <p>{t('aboutMakerText')}</p>
      </section>

      <div className="small-buttons">
        <Link to="/" className="button">{t('goHome')}</Link>
        <Link to="/caregiver" className="button button-outline">{t('forCaregivers')}</Link>
      </div>
    </>
  )
}
