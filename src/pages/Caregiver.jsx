import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmBox from '../components/ConfirmBox.jsx'
import ItemForm from '../components/ItemForm.jsx'
import ListEditor from '../components/ListEditor.jsx'
import Reminders from '../components/Reminders.jsx'
import Section from '../components/Section.jsx'
import TitleBar from '../components/TitleBar.jsx'
import TodaySummary from '../components/TodaySummary.jsx'
import { caregiverSections } from '../data/caregiverSections.js'
import { sortByTime } from '../lib/dates.js'
import { loadData, resetData, saveData } from '../lib/storage.js'

const NOT_SAVED = 'This browser could not save the change. It will be lost when you close the page.'

const personFields = [
  { name: 'personName', label: 'Name shown on the lost card', required: 'Please write a name.' },
]

export default function Caregiver() {
  const [data, setData] = useState(loadData)
  // Changing this number rebuilds the forms, so a reset also clears open ones.
  const [resetCount, setResetCount] = useState(0)

  // Shows the change on this page, saves it, and returns the message to show.
  function change(changes, doneMessage) {
    const isSaved = saveData(changes)
    setData({ ...data, ...changes })
    return isSaved ? doneMessage : NOT_SAVED
  }

  function reset() {
    const isSaved = resetData()
    setData(loadData())
    setResetCount(resetCount + 1)
    return isSaved ? 'The demo data is back.' : NOT_SAVED
  }

  return (
    <>
      <TitleBar title="For caregivers" />
      <p className="message">
        Prototype: there is no login. Please do not enter real personal or health details.
      </p>

      <TodaySummary routines={data.routines} done={data.done} />

      <div className="caregiver-sections" key={resetCount}>
        {caregiverSections.map((section) => (
          <ListEditor
            key={section.key}
            section={section}
            items={section.key === 'routines' ? sortByTime(data.routines) : data[section.key]}
            onChange={(items, doneMessage) => change({ [section.key]: items }, doneMessage)}
          />
        ))}
        <Reminders routines={data.routines} done={data.done} personName={data.personName} />
        <PersonName data={data} onChange={change} />
        <section className="card">
          <h2>Support for you</h2>
          <p>Short, kind tips and helplines for caregivers.</p>
          <div className="small-buttons">
            <Link to="/support" className="button">Caregiver support</Link>
          </div>
        </section>
      </div>

      <ResetDemo onReset={reset} />
    </>
  )
}

function PersonName({ data, onChange }) {
  const [message, setMessage] = useState('')

  return (
    <Section title="Person's name" detail={data.personName}>
      <p className="save-message" role="status">{message}</p>
      <ItemForm
        fields={personFields}
        item={data}
        onSave={(values) => setMessage(onChange(values, 'Saved.'))}
      />
    </Section>
  )
}

function ResetDemo({ onReset }) {
  const [isAsking, setIsAsking] = useState(false)
  const [message, setMessage] = useState('')
  const headingRef = useRef(null)

  function close() {
    setIsAsking(false)
    headingRef.current.focus()
  }

  return (
    <Section title="Start again" detail="Bring back the demo data" headingRef={headingRef}>
      <p className="save-message" role="status">{message}</p>
      {isAsking ? (
        <ConfirmBox
          question="Remove all your changes and bring back the demo data?"
          yesLabel="Reset"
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
            Reset demo data
          </button>
        </div>
      )}
    </Section>
  )
}
