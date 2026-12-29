import { Fragment } from 'react'
import ReadAloud from '../components/ReadAloud.jsx'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getTranslator } from '../i18n/translate.js'
import { getCallLink, getWhatsAppLink, isDemoNumber } from '../lib/links.js'
import { usePageTitle } from '../lib/usePageTitle.js'
import { useSavedData } from '../lib/useSavedData.js'

// The words of the card in one language.
function getCard(language, data) {
  const t = getTranslator(language)
  const { personName, contacts } = translateDemo(data, t)
  const contact = contacts[0]
  const card = {
    locale: t('locale'),
    title: t('lostTitle'),
    name: t('lostName', { name: personName }),
    memory: t('lostMemory'),
    call: t('lostCall'),
    contactName: contact ? `${contact.name} (${contact.relation})` : '',
    readContact: contact ? t('readLostContact', contact) : '',
  }
  return { ...card, text: `${card.title} ${card.name} ${card.memory} ${card.call}` }
}

// A stranger may read this card, so it always shows Hindi and English together.
// The chosen language comes first.
export default function LostCard() {
  const { language, t } = useLanguage()
  const [data] = useSavedData()
  usePageTitle(t('iAmLost'))

  const first = getCard(language, data)
  const second = getCard(language === 'hi' ? 'en' : 'hi', data)
  const phone = data.contacts[0]?.phone
  // A name typed by the family is the same in both languages, so show it once.
  const contactCards = first.contactName === second.contactName ? [first] : [first, second]

  const contactText = phone ? `\n\n${contactCards.map((card) => card.contactName).join(' / ')}: ${phone}` : ''
  const message = `${first.text}\n\n${second.text}${contactText}`

  return (
    <>
      <section className="lost-card">
        <h1>{first.title}</h1>
        <CardText card={first} />
        <div className="lost-second" lang={second.locale}>
          <p className="lost-title">{second.title}</p>
          <CardText card={second} />
        </div>
        {phone && (
          <div className="lost-contact">
            <p>
              {contactCards.map((card, index) => (
                <Fragment key={card.locale}>
                  {index > 0 && ' / '}
                  <span lang={card.locale}>{card.contactName}</span>
                </Fragment>
              ))}
            </p>
            {isDemoNumber(phone) ? (
              <p className="lost-phone">{phone}</p>
            ) : (
              <a className="lost-phone" href={getCallLink(phone)}>{phone}</a>
            )}
          </div>
        )}
      </section>

      <div className="lost-actions">
        <a className="button" href={getWhatsAppLink(message)} target="_blank" rel="noopener noreferrer">
          {t('shareWhatsApp')}
        </a>
        <ReadAloud text={`${first.text} ${first.readContact}`.trim()} />
        <button type="button" className="button button-outline" onClick={() => window.print()}>
          {t('print')}
        </button>
      </div>
    </>
  )
}

function CardText({ card }) {
  return (
    <>
      <p className="lost-name">{card.name}</p>
      <p>{card.memory}</p>
      <p>{card.call}</p>
    </>
  )
}
