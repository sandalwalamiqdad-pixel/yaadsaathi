import ReadAloud from '../components/ReadAloud.jsx'
import { getCallLink, getWhatsAppLink, isDemoNumber } from '../lib/links.js'
import { loadData } from '../lib/storage.js'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function LostCard() {
  const { personName, contacts } = loadData()
  const contact = contacts[0]
  usePageTitle('I am lost')

  const cardText = `Please help me. My name is ${personName}. I have memory problems. Please call my family.`
  const contactText = contact ? ` ${contact.name} (${contact.relation}): ${contact.phone}` : ''
  const message = cardText + contactText

  return (
    <>
      <section className="lost-card">
        <h1>Please help me.</h1>
        <p className="lost-name">My name is {personName}.</p>
        <p>I have memory problems.</p>
        <p>Please call my family.</p>
        {contact && (
          <div className="lost-contact">
            <p>{contact.name} ({contact.relation})</p>
            {isDemoNumber(contact.phone) ? (
              <p className="lost-phone">{contact.phone}</p>
            ) : (
              <a className="lost-phone" href={getCallLink(contact.phone)}>{contact.phone}</a>
            )}
          </div>
        )}
      </section>

      <div className="lost-actions">
        <ReadAloud text={contact ? `${cardText} Call ${contact.name}, ${contact.relation}.` : cardText} />
        <button type="button" className="button button-outline" onClick={() => window.print()}>
          Print
        </button>
        <a className="button" href={getWhatsAppLink(message)} target="_blank" rel="noopener noreferrer">
          Share on WhatsApp
        </a>
      </div>
    </>
  )
}
