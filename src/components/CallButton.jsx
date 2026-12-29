import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getCallLink, isDemoNumber } from '../lib/links.js'
import { PhoneIcon } from './Icons.jsx'

// Calls a family contact. The demo number shows a message and never dials.
export default function CallButton({ contact }) {
  const { t } = useLanguage()
  const [showMessage, setShowMessage] = useState(false)
  const label = (
    <>
      <PhoneIcon />
      {t('callPerson', { name: contact.name, relation: contact.relation })}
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
          <p className="message">{t('demoNumber')}</p>
        )}
      </div>
    </div>
  )
}
