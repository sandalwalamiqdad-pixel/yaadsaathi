import { Link } from 'react-router-dom'
import CallButton from '../components/CallButton.jsx'
import Helplines from '../components/Helplines.jsx'
import { PhoneIcon, PinIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { EMERGENCY_NUMBER } from '../data/helplines.js'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getCallLink } from '../lib/links.js'
import { useSavedData } from '../lib/useSavedData.js'

export default function Help() {
  const { t } = useLanguage()
  const [data] = useSavedData()
  const mainContact = translateDemo(data, t).contacts[0]

  const callText = mainContact
    ? t('answerCall', { name: mainContact.name, relation: mainContact.relation })
    : ''
  // Spaces between the digits make the voice say "1 1 2".
  const emergencyText = t('readEmergency', { number: EMERGENCY_NUMBER.split('').join(' ') })

  return (
    <>
      <TitleBar title={t('iNeedHelp')} readText={`${callText} ${emergencyText} ${t('readLost')}`.trim()} />

      <div className="help-choices">
        {mainContact ? (
          <CallButton contact={mainContact} />
        ) : (
          <p className="card">{t('addPhoneNumber')}</p>
        )}
        <a className="button button-large button-emergency" href={getCallLink(EMERGENCY_NUMBER)}>
          <PhoneIcon />
          {t('callEmergency', { number: EMERGENCY_NUMBER })}
        </a>
        <Link className="button button-large button-outline" to="/lost">
          <PinIcon />
          {t('iAmLost')}
        </Link>
      </div>

      <Helplines />
    </>
  )
}
