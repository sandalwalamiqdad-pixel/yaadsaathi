import { useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { NOT_SET_UP } from '../lib/cloud.js'
import { getJoinLink, getWhatsAppLink } from '../lib/links.js'
import { loadConnection } from '../lib/storage.js'
import { connectPhones, NOT_SAVED } from '../lib/sync.js'
import Section from './Section.jsx'

// First explains what is saved online. Only after the caregiver agrees, it
// connects this phone and shows the private link for the other phone.
export default function ConnectPhones() {
  const { t } = useLanguage()
  const [code, setCode] = useState(() => loadConnection()?.code)
  const [isConnecting, setIsConnecting] = useState(false)
  // The key of the message, so that it also changes with the language.
  const [messageKey, setMessageKey] = useState('')
  const [errorKey, setErrorKey] = useState('')
  const headingRef = useRef(null)

  async function agree() {
    if (isConnecting) return
    setIsConnecting(true)
    setErrorKey('')
    const result = await connectPhones()
    setIsConnecting(false)

    if (result.ok) {
      setCode(loadConnection().code)
      setMessageKey('connectReady')
      // The button that was used is gone now, so keyboard focus goes to the heading.
      headingRef.current?.focus()
    } else {
      setErrorKey(getErrorKey(result.reason))
    }
  }

  async function copy(link) {
    try {
      await navigator.clipboard.writeText(link)
      setMessageKey('linkCopied')
    } catch {
      setMessageKey('linkNotCopied')
    }
  }

  return (
    <Section title={t('connectPhones')} detail={t('connectDetail')} headingRef={headingRef}>
      <p className="save-message" role="status">{messageKey && t(messageKey)}</p>
      {code ? (
        <PrivateLink link={getJoinLink(window.location.origin, code)} onCopy={copy} />
      ) : (
        <>
          <p>{t('connectWhat')}</p>
          <p>{t('connectOnline')}</p>
          <p className="message">{t('connectFakeOnly')}</p>
          <div className="small-buttons">
            <button type="button" className="button" onClick={agree}>
              {isConnecting ? t('connecting') : t('connectAgree')}
            </button>
          </div>
          <div role="alert">{errorKey && <p className="field-error">{t(errorKey)}</p>}</div>
        </>
      )}
    </Section>
  )
}

function PrivateLink({ link, onCopy }) {
  const { t } = useLanguage()

  return (
    <>
      <p>{t('connectSteps')}</p>
      <p className="private-link">{link}</p>
      <p className="message">{t('connectWarning')}</p>
      <div className="small-buttons">
        <button type="button" className="button" onClick={() => onCopy(link)}>{t('copyLink')}</button>
        <a
          className="button button-outline"
          href={getWhatsAppLink(t('connectMessage', { link }))}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('shareWhatsApp')}
        </a>
      </div>
    </>
  )
}

function getErrorKey(reason) {
  if (reason === NOT_SET_UP) return 'connectNotSetUp'
  if (reason === NOT_SAVED) return 'connectNotSaved'
  return 'connectFailed'
}
