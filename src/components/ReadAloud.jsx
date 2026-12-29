import { useLanguage } from '../i18n/LanguageContext.js'
import { useSpeech } from '../lib/useSpeech.js'
import { SpeakerIcon, StopIcon } from './Icons.jsx'

export default function ReadAloud({ text }) {
  const { language } = useLanguage()
  // The key makes a new button after a language change, which stops the old reading.
  return <ReadButton key={language} text={text} />
}

function ReadButton({ text }) {
  const { t } = useLanguage()
  const { canRead, isReading, read, stop } = useSpeech(t('locale'))
  if (!canRead) return null

  return (
    <button
      type="button"
      className="button button-outline read-aloud"
      onClick={() => (isReading ? stop() : read(text))}
    >
      {isReading ? <StopIcon /> : <SpeakerIcon />}
      {isReading ? t('stopReading') : t('readAloud')}
    </button>
  )
}
