import { Link } from 'react-router-dom'
import CallButton from '../components/CallButton.jsx'
import Helplines from '../components/Helplines.jsx'
import { PhoneIcon } from '../components/Icons.jsx'
import ReadAloud from '../components/ReadAloud.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { EMERGENCY_NUMBER } from '../data/helplines.js'
import { getCallLink } from '../lib/links.js'
import { loadData } from '../lib/storage.js'

export default function Help() {
  const mainContact = loadData().contacts[0]

  const callText = mainContact ? `You can call ${mainContact.name}, your ${mainContact.relation}. ` : ''
  // Spaces between the digits make the voice say "1 1 2".
  const emergencyText = `In an emergency, call ${EMERGENCY_NUMBER.split('').join(' ')}.`

  return (
    <>
      <TitleBar theme="help" icon={<PhoneIcon />} title="I need help" />
      <ReadAloud text={`${callText}${emergencyText} If you are lost, tap I am lost.`} />

      <div className="help-choices">
        {mainContact ? (
          <CallButton contact={mainContact} />
        ) : (
          <p className="card">Ask your family to add their phone number here.</p>
        )}
        <a className="button button-large button-emergency" href={getCallLink(EMERGENCY_NUMBER)}>
          Call {EMERGENCY_NUMBER} (Emergency)
        </a>
        <Link className="button button-large button-outline" to="/lost">
          I am lost
        </Link>
      </div>

      <Helplines />
    </>
  )
}
