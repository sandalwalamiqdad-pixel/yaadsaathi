import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmBox from '../components/ConfirmBox.jsx'
import ConnectPhones from '../components/ConnectPhones.jsx'
import EasySetup from '../components/EasySetup.jsx'
import { GlobeIcon, PersonIcon, StartAgainIcon } from '../components/Icons.jsx'
import ItemForm from '../components/ItemForm.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import ListEditor from '../components/ListEditor.jsx'
import Reminders from '../components/Reminders.jsx'
import Section from '../components/Section.jsx'
import TitleBar from '../components/TitleBar.jsx'
import TodaySummary from '../components/TodaySummary.jsx'
import { getCaregiverSections } from '../data/caregiverSections.js'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { sortByTime } from '../lib/dates.js'
import { loadData, resetData, saveData } from '../lib/storage.js'
import { useConnection } from '../lib/useConnection.js'
import { useSavedData } from '../lib/useSavedData.js'

export default function Caregiver() {
  const { language, t } = useLanguage()
  const [data, setData] = useSavedData()
  // Changing this number rebuilds the forms, so a reset also clears open ones.
  const [resetCount, setResetCount] = useState(0)
  const isConnected = Boolean(useConnection())

  const shown = translateDemo(data, t)

  // Shows the change on this page, saves it, and returns the message to show.
  function change(changes, doneMessage) {
    const isSaved = saveData(changes)
    setData({ ...data, ...changes })
    return isSaved ? doneMessage : t('notSaved')
  }

  // Adds the ticked rows of the AI draft. It starts from the saved lists, not from
  // the translated ones, so everything that is already there stays as it is.
  function addFromDraft({ routines, family }) {
    const saved = loadData()
    const changes = {}
    if (routines.length > 0) changes.routines = [...saved.routines, ...routines]
    if (family.length > 0) changes.family = [...saved.family, ...family]
    return change(changes, t('saved'))
  }

  function reset() {
    const isSaved = resetData()
    setData(loadData())
    setResetCount(resetCount + 1)
    return isSaved ? t('resetDone') : t('notSaved')
  }

  return (
    <>
      <TitleBar title={t('forCaregivers')} />
      <p className="message">{t('prototypeNote')}</p>

      <TodaySummary routines={shown.routines} done={data.done} />

      <EasySetup onAdd={addFromDraft} />

      <Section title={t('language')} detail={language === 'hi' ? 'हिन्दी' : 'English'} icon={<GlobeIcon />}>
        <LanguageSwitch />
      </Section>

      <ConnectPhones />

      {/* A language change also rebuilds the forms, so no old words stay on the page. */}
      <div className="caregiver-sections" key={`${language}-${resetCount}`}>
        {getCaregiverSections(t).map((section) => (
          <ListEditor
            key={section.key}
            section={section}
            items={section.key === 'routines' ? sortByTime(shown.routines) : shown[section.key]}
            onChange={(items, doneMessage) => change({ [section.key]: items }, doneMessage)}
          />
        ))}
        <Reminders routines={shown.routines} done={data.done} personName={shown.personName} />
        <PersonName data={shown} onChange={change} />
        <section className="card">
          <h2>{t('supportTitle')}</h2>
          <p>{t('supportText')}</p>
          <div className="small-buttons">
            <Link to="/support" className="button">{t('support')}</Link>
          </div>
        </section>
      </div>

      {/* A reset would replace the data on the other phone too. */}
      {isConnected ? (
        <Section title={t('startAgain')} detail={t('resetDetail')} icon={<StartAgainIcon />}>
          <p>{t('resetDisconnectFirst')}</p>
        </Section>
      ) : (
        <ResetDemo key={language} onReset={reset} />
      )}
    </>
  )
}

function PersonName({ data, onChange }) {
  const { t } = useLanguage()
  const [message, setMessage] = useState('')
  // If another phone changes the name, the form is built again with the new name.
  const [ownName, setOwnName] = useState(data.personName)
  const fields = [
    { name: 'personName', label: t('personNameLabel'), required: t('nameNeeded') },
  ]

  return (
    <Section title={t('personName')} detail={data.personName} icon={<PersonIcon />}>
      <p className="save-message" role="status">{message}</p>
      <ItemForm
        key={data.personName === ownName ? 'own' : data.personName}
        fields={fields}
        item={data}
        onSave={(values) => {
          setMessage(onChange(values, t('saved')))
          setOwnName(values.personName)
        }}
      />
    </Section>
  )
}

function ResetDemo({ onReset }) {
  const { t } = useLanguage()
  const [isAsking, setIsAsking] = useState(false)
  const [message, setMessage] = useState('')
  const headingRef = useRef(null)

  function close() {
    setIsAsking(false)
    headingRef.current.focus()
  }

  return (
    <Section title={t('startAgain')} detail={t('resetDetail')} icon={<StartAgainIcon />} headingRef={headingRef}>
      <p className="save-message" role="status">{message}</p>
      {isAsking ? (
        <ConfirmBox
          question={t('resetQuestion')}
          yesLabel={t('reset')}
          onYes={() => {
            setMessage(onReset())
            close()
          }}
          onNo={close}
        />
      ) : (
        <div className="small-buttons">
          <button
            type="button"
            className="button button-outline"
            onClick={() => {
              setMessage('')
              setIsAsking(true)
            }}
          >
            {t('resetDemo')}
          </button>
        </div>
      )}
    </Section>
  )
}
