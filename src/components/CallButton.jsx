import { useState } from 'react'
import { getCallLink, isDemoNumber } from '../lib/links.js'
import { PhoneIcon } from './Icons.jsx'

// Calls a family contact. The demo number shows a message and never dials.
export default function CallButton({ contact }) {
  const [showMessage, setShowMessage] = useState(false)
  const label = (
    <>
      <PhoneIcon />
      Call {contact.name} ({contact.relation})
    </>
  )

  if (!isDemoNumber(contact.phone)) {
    return (
      <a className="button button-large" href={getCallLink(contact.phone)}>
        {label}
      </a>
    )
  }

  return (
    <div>
      <button type="button" className="button button-large" onClick={() => setShowMessage(true)}>
        {label}
      </button>
      <div role="status">
        {showMessage && (
          <p className="message">This is a demo number. Add a real one in For caregivers.</p>
        )}
      </div>
    </div>
  )
}
