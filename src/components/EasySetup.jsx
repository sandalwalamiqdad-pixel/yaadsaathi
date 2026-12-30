import { useEffect, useRef, useState } from 'react'
import { getCaregiverSections } from '../data/caregiverSections.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getItems, getRows, MAX_MESSAGE } from '../lib/draft.js'
import { getDraft } from '../lib/easySetup.js'
import { useMic } from '../lib/useMic.js'
import { PencilIcon } from './Icons.jsx'
import { Field } from './ItemForm.jsx'
import Section from './Section.jsx'

// The caregiver agrees, writes a message, checks the AI's draft and adds the
// ticked rows. "onAdd" saves them and returns the message to show.
export default function EasySetup({ onAdd }) {
  const { language, t } = useLanguage()
  const [hasAgreed, setHasAgreed] = useState(false)
  const [text, setText] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)
  // null, or the rows of the draft
  const [rows, setRows] = useState(null)
  // True when some rows of this draft were already added
  const [hasAdded, setHasAdded] = useState(false)
  const [message, setMessage] = useState('')
  const [errorKey, setErrorKey] = useState('')
  const headingRef = useRef(null)

  async function makeDraft(event) {
    event.preventDefault()
    if (isWaiting) return
    setMessage('')
    setErrorKey('')
    if (text.trim() === '') {
      setErrorKey('easyWriteFirst')
      return
    }
    setIsWaiting(true)
    const draft = await getDraft(text.trim(), language)
    setIsWaiting(false)

    const newRows = draft ? getRows(draft, t) : []
    if (newRows.length > 0) setRows(newRows)
    else setErrorKey(draft ? 'easyNothingFound' : 'easyFailed')
  }

  // The button that was used is gone now, so keyboard focus goes to the heading.
  function closeDraft() {
    setRows(null)
    setHasAdded(false)
    headingRef.current.focus()
  }

  function add(ticked) {
    const now = Date.now()
    const result = onAdd({ routines: getItems(ticked, 'routines', now), family: getItems(ticked, 'family', now) })
    // Added rows leave the draft, so they cannot be added twice.
    const left = rows.filter((row) => !ticked.includes(row))
    if (left.length > 0) {
      setMessage(result === t('saved') ? t('easySavedRest') : result)
      setHasAdded(true)
      setRows(left)
      headingRef.current.focus()
    } else {
      setMessage(result)
      setText('')
      closeDraft()
    }
  }

  function renderStep() {
    if (!hasAgreed) return <Explanation onAgree={() => setHasAgreed(true)} />
    if (rows) {
      return (
        <Draft
          rows={rows}
          hasAdded={hasAdded}
          onChange={(newRows) => {
            setMessage('')
            setRows(newRows)
          }}
          onAdd={add}
          onBack={() => {
            setMessage('')
            // Some of this message was added already, so start again with an empty box.
            if (hasAdded) setText('')
            closeDraft()
          }}
        />
      )
    }
    return <MessageForm text={text} setText={setText} isWaiting={isWaiting} onSubmit={makeDraft} />
  }

  return (
    <Section title={t('easySetup')} detail={t('easyDetail')} icon={<PencilIcon />} look="easy" headingRef={headingRef}>
      <p className="save-message" role="status">{message}</p>
      {renderStep()}
      <div role="alert">{errorKey && !rows && <p className="field-error">{t(errorKey)}</p>}</div>
    </Section>
  )
}

function Explanation({ onAgree }) {
  const { t } = useLanguage()

  return (
    <>
      <p>{t('easyWhat')}</p>
      <p>{t('easyGoogle')}</p>
      <p className="message">{t('easyFakeOnly')}</p>
      <div className="small-buttons">
        <button type="button" className="button" onClick={onAgree}>{t('easyAgree')}</button>
      </div>
    </>
  )
}

function MessageForm({ text, setText, isWaiting, onSubmit }) {
  const { t } = useLanguage()
  const boxRef = useRef(null)
  const mic = useMic(t('locale'), (words) => setText((old) => `${old} ${words}`.trim().slice(0, MAX_MESSAGE)))

  // This form was just opened, so move to the text box.
  useEffect(() => boxRef.current.focus(), [])

  function handleSubmit(event) {
    // Words that are still being heard go into the box first, so they can be checked.
    if (mic.isListening) {
      event.preventDefault()
      mic.stop()
    } else {
      onSubmit(event)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="easy-text">{t('easyLabel')}</label>
        <textarea
          id="easy-text"
          ref={boxRef}
          rows={5}
          value={text}
          maxLength={MAX_MESSAGE}
          readOnly={isWaiting}
          aria-describedby="easy-help"
          onChange={(event) => setText(event.target.value)}
        />
        <div id="easy-help">
          <p className="field-hint">{t('easyExample')}</p>
          <p className="field-hint">{t('easyCount', { count: text.length, max: MAX_MESSAGE })}</p>
        </div>
      </div>
      {mic.canListen && <p className="field-hint">{t('easyMicNote')}</p>}
      {mic.hasProblem && <p className="field-error" role="alert">{t('easyMicProblem')}</p>}
      <div className="small-buttons">
        <button type="submit" className="button">{isWaiting ? t('easyWaiting') : t('easyMake')}</button>
        {mic.canListen && !isWaiting && (
          <button type="button" className="button button-outline" onClick={mic.isListening ? mic.stop : mic.start}>
            {mic.isListening ? t('easyMicStop') : t('easyMic')}
          </button>
        )}
      </div>
    </form>
  )
}

function Draft({ rows, hasAdded, onChange, onAdd, onBack }) {
  const { t } = useLanguage()
  const [errorKey, setErrorKey] = useState('')
  const formRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => titleRef.current.focus(), [])

  // The same boxes as in the lists below, but without the picture.
  const sections = getCaregiverSections(t)
  const getFields = (row) =>
    sections.find(({ key }) => key === row.list).fields
      .filter((field) => !field.options)
      .map((field) => (field.name === 'relation' ? { ...field, hint: t('easyRelationHint') } : field))
  const isMissing = (row, field) => Boolean(field.required) && row.values[field.name].trim() === ''

  function changeRow(row, changes) {
    setErrorKey('')
    onChange(rows.map((other) => (other.id === row.id ? { ...row, ...changes } : other)))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const ticked = rows.filter((row) => row.isTicked)
    for (const row of ticked) {
      const field = getFields(row).find((item) => isMissing(row, item))
      if (field) {
        setErrorKey('easyFillIn')
        formRef.current.elements[`${row.id}-${field.name}`].focus()
        return
      }
    }
    if (ticked.length === 0) setErrorKey('easyTickFirst')
    else onAdd(ticked)
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <h3 ref={titleRef} tabIndex={-1}>{t('easyCheck')}</h3>
      <p>{t('easyCheckText')} {!hasAdded && t('easyNothingSaved')}</p>
      {rows.map((row) => {
        const label = t(row.list === 'routines' ? 'easyTickRoutine' : 'easyTickPerson', { number: row.number })
        return (
          <div key={row.id} className="item-form" role="group" aria-label={label}>
            <label className="easy-tick">
              <input
                type="checkbox"
                checked={row.isTicked}
                onChange={(event) => changeRow(row, { isTicked: event.target.checked })}
              />
              {label}
            </label>
            {getFields(row).map((field) => (
              <Field
                key={field.name}
                field={field}
                id={`${row.id}-${field.name}`}
                value={row.values[field.name]}
                error={isMissing(row, field) ? t('easyPleaseCheck') : ''}
                onChange={(value) => changeRow(row, { values: { ...row.values, [field.name]: value } })}
              />
            ))}
          </div>
        )
      })}
      <div role="alert">{errorKey && <p className="field-error">{t(errorKey)}</p>}</div>
      <div className="small-buttons">
        <button type="submit" className="button">{t('easyAdd')}</button>
        <button type="button" className="button button-outline" onClick={onBack}>{t(hasAdded ? 'easyClose' : 'easyBack')}</button>
      </div>
    </form>
  )
}
