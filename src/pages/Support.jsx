import Helplines from '../components/Helplines.jsx'
import { CalendarIcon, FamilyIcon, HeartIcon, RoutineIcon, SpeakerIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'

// The words are in src/i18n/en.js and hi.js.
const tips = [
  { title: 'tipSpeak', icon: <SpeakerIcon />, text: 'tipSpeakText' },
  { title: 'tipChoices', icon: <RoutineIcon name="food" />, text: 'tipChoicesText' },
  { title: 'tipQuiz', icon: <HeartIcon />, text: 'tipQuizText' },
  { title: 'tipRoutine', icon: <CalendarIcon />, text: 'tipRoutineText' },
  { title: 'tipRest', icon: <FamilyIcon />, text: 'tipRestText' },
]

export default function Support() {
  const { t } = useLanguage()

  return (
    <>
      <TitleBar title={t('support')} />
      <img className="photo" src="/photos/about.webp" alt={t('photoHands')} width="1200" height="675" />
      <p>{t('supportIntro')}</p>

      <ul className="list list-two-columns">
        {tips.map((tip) => (
          <li key={tip.title} className="card">
            <h2 className="tip-title">
              <span className="card-icon">{tip.icon}</span>
              {t(tip.title)}
            </h2>
            <p>{t(tip.text)}</p>
          </li>
        ))}
      </ul>

      <p className="message">{t('askDoctor')}</p>
      <Helplines />
    </>
  )
}
