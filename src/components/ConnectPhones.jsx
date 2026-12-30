import { useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { NOT_SET_UP } from '../lib/cloud.js'
import { getJoinLink, getWhatsAppLink } from '../lib/links.js'
import { stopConnection } from '../lib/storage.js'
import { connectPhones, deleteOnlineData, NOT_SAVED } from '../lib/sync.js'
import { useConnection } from '../lib/useConnection.js'
import ConfirmBox from './ConfirmBox.jsx'
import { PhonesIcon } from './Icons.jsx'
import Section from './Section.jsx'

// First explains what is saved online. Only after the caregiver agrees, it
// connects this phone and shows the private link for the other phone.
export default function ConnectPhones() {
  const { t } = useLanguage()
  const connection = useConnection()
  // What is happening now: '', 'connecting', 'deleting',
  // or a question: 'askDisconnect', 'askDelete'
  const [step, setStep] = useState('')
  // The keys of the messages, so that they also change with the language.
  const [messageKey, setMessageKey] = useState('')
  const [errorKey, setErrorKey] = useState('')
  const headingRef = useRef(null)

  function start(newStep) {
    setMessageKey('')
    setErrorKey('')
    setStep(newStep)
  }

  // The button that was used is gone now, so keyboard focus goes to the heading.
  function finish(newMessageKey) {
    setStep('')
    setMessageKey(newMessageKey)
    headingRef.current?.focus()
  }

  async function agree() {
    if (step === 'connecting') return
    start('connecting')
    const result = await connectPhones()
    if (result.ok) {
      finish('connectReady')
    } else {
      setStep('')
      setErrorKey(getErrorKey(result.reason))
    }
  }

  function disconnect() {
    stopConnection()
    finish('disconnected')
  }

  async function deleteOnline() {
    start('deleting')
    const isDeleted = await deleteOnlineData()
    finish(isDeleted ? 'onlineDeleted' : '')
    if (!isDeleted) setErrorKey('deleteOnlineFailed')
  }

  async function copy(link) {
    try {
      await navigator.clipboard.writeText(link)
      setMessageKey('linkCopied')
    } catch {
      setMessageKey('linkNotCopied')
    }
  }

  function renderConnected() {
    if (step === 'askDisconnect') {
      return (
        <ConfirmBox
          question={t('disconnectQuestion')}
          yesLabel={t('disconnectYes')}
          onYes={disconnect}
          onNo={() => finish('')}
        />
      )
    }
    if (step === 'askDelete') {
      return (
        <ConfirmBox
          question={t('deleteOnlineQuestion')}
          yesLabel={t('delete')}
          onYes={deleteOnline}
          onNo={() => finish('')}
        />
      )
    }
    if (step === 'deleting') return <p role="status">{t('deletingOnline')}</p>

    return (
      <>
        <PrivateLink link={getJoinLink(window.location.origin, connection.code)} onCopy={copy} />
        <div className="small-buttons">
          <button type="button" className="button button-outline" onClick={() => start('askDisconnect')}>
            {t('disconnect')}
          </button>
          <button type="button" className="button button-outline" onClick={() => start('askDelete')}>
            {t('deleteOnline')}
          </button>
        </div>
      </>
    )
  }

  return (
    <Section title={t('connectPhones')} detail={t(getStatusKey(connection))} icon={<PhonesIcon />} headingRef={headingRef}>
      <p className="save-message" role="status">{messageKey && t(messageKey)}</p>
      {connection ? renderConnected() : <Explanation isConnecting={step === 'connecting'} onAgree={agree} />}
      <div role="alert">{errorKey && <p className="field-error">{t(errorKey)}</p>}</div>
    </Section>
  )
}

function getStatusKey(connection) {
  if (!connection) return 'statusNotConnected'
  const isWaiting = connection.family || connection.done.length > 0
  return connection.isOnline && !isWaiting ? 'statusOnline' : 'statusOnPhone'
}

function getErrorKey(reason) {
  if (reason === NOT_SET_UP) return 'connectNotSetUp'
  if (reason === NOT_SAVED) return 'connectNotSaved'
  return 'connectFailed'
}

function Explanation({ isConnecting, onAgree }) {
  const { t } = useLanguage()

  return (
    <>
      <p>{t('connectWhat')}</p>
      <p>{t('connectOnline')}</p>
      <p className="message">{t('connectFakeOnly')}</p>
      <div className="small-buttons">
        <button type="button" className="button" onClick={onAgree}>
          {isConnecting ? t('connecting') : t('connectAgree')}
        </button>
      </div>
    </>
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
