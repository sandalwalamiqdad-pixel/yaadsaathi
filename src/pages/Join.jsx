import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import ConfirmBox from '../components/ConfirmBox.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { useLanguage } from '../i18n/LanguageContext.js'
import { NOT_SET_UP, WRONG_LINK } from '../lib/cloud.js'
import { hasOtherData, loadConnection } from '../lib/storage.js'
import { joinFamily, NOT_SAVED, openLink } from '../lib/sync.js'

// Opens a private link like /join#CODE. The code is taken out of the address
// bar straight away, so it is not seen or shared by mistake. (The browser's own
// history may still remember the link. A website cannot change that.)
export default function Join() {
  const { t } = useLanguage()
  const { hash } = useLocation()
  const navigate = useNavigate()
  // The code is remembered only here, while this page is open.
  const [code, setCode] = useState('')
  const newCode = hash.slice(1)
  if (newCode && newCode !== code) setCode(newCode)

  useEffect(() => {
    if (hash) navigate('/join', { replace: true })
  }, [hash, navigate])

  // Wait until the code has left the address bar.
  if (hash) return null

  return (
    <>
      <TitleBar title={t('joinTitle')} />
      <section className="card">
        {code ? <OpenLink key={code} code={code} /> : <Message text={t('joinNoCode')} />}
      </section>
    </>
  )
}

const messageKeys = {
  [WRONG_LINK]: 'joinWrongLink',
  [NOT_SET_UP]: 'connectNotSetUp',
  [NOT_SAVED]: 'joinNotSaved',
}

function OpenLink({ code }) {
  const { t, changeLanguage } = useLanguage()
  const navigate = useNavigate()
  // null while waiting, then the answer from openLink
  const [family, setFamily] = useState(null)
  const [tryCount, setTryCount] = useState(1)

  function join(newFamily) {
    if (!joinFamily(code, newFamily)) {
      setFamily({ ok: false, reason: NOT_SAVED })
      return
    }
    // A new phone starts in the caregiver's language.
    const { language } = newFamily.value.data
    if (language === 'en' || language === 'hi') changeLanguage(language)
    navigate('/', { replace: true })
  }

  useEffect(() => {
    // This phone already uses this link, so there is nothing to replace.
    if (loadConnection()?.code === code) {
      navigate('/', { replace: true })
      return
    }

    let isPageOpen = true
    openLink(code).then((newFamily) => {
      if (!isPageOpen) return
      if (newFamily.ok && !hasOtherData(newFamily.value.data)) join(newFamily)
      else setFamily(newFamily)
    })
    return () => {
      isPageOpen = false
    }
    // Only a new code or "Try again" opens the link again.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [code, tryCount])

  if (!family) return <p role="status">{t('joinOpening')}</p>

  if (family.ok) {
    return (
      <ConfirmBox
        question={t('joinQuestion')}
        yesLabel={t('replace')}
        onYes={() => join(family)}
        onNo={() => navigate('/', { replace: true })}
      />
    )
  }

  if (messageKeys[family.reason]) {
    return <Message text={t(messageKeys[family.reason])} />
  }

  return (
    <>
      <p role="alert">{t('joinNoInternet')}</p>
      <div className="small-buttons">
        <button
          type="button"
          className="button"
          onClick={() => {
            setFamily(null)
            setTryCount(tryCount + 1)
          }}
        >
          {t('tryAgain')}
        </button>
      </div>
    </>
  )
}

function Message({ text }) {
  const { t } = useLanguage()

  return (
    <>
      <p role="alert">{text}</p>
      <div className="small-buttons">
        <Link to="/" className="button">{t('home')}</Link>
      </div>
    </>
  )
}
