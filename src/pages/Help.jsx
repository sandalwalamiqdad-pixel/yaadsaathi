import { Link } from 'react-router-dom'
import CallButton from '../components/CallButton.jsx'
import { PhoneIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { EMERGENCY_NUMBER, helplines } from '../data/helplines.js'
import { getCallLink } from '../lib/links.js'
import { loadData } from '../lib/storage.js'

export default function Help() {
  const mainContact = loadData().contacts[0]

  return (
    <>
      <TitleBar theme="help" icon={<PhoneIcon />} title="I need help" />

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

      <section className="card">
        <h2>Helplines for families</h2>
        <ul className="helplines">
          {helplines.map((helpline) => (
            <li key={helpline.phone}>
              {helpline.name}
              <a href={getCallLink(helpline.phone)} aria-label={`Call ${helpline.name}, ${helpline.phone}`}>
                {helpline.phone}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
