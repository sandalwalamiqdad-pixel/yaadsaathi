import { useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import ConfirmBox from './ConfirmBox.jsx'
import { CalendarIcon, FamilyIcon, NoteIcon, PhoneIcon } from './Icons.jsx'
import ItemForm from './ItemForm.jsx'
import Section from './Section.jsx'

const icons = { routines: <CalendarIcon />, family: <FamilyIcon />, songs: <NoteIcon />, contacts: <PhoneIcon /> }

// Shows one list with Add, Edit and Delete. "onChange" receives the new list
// and returns the message to show, for example "Saved."
export default function ListEditor({ section, items, onChange }) {
  const { t } = useLanguage()
  // What is open now: null, { action: 'add' }, or { action: 'edit' or 'delete', id }
  const [open, setOpen] = useState(null)
  const [message, setMessage] = useState('')
  const headingRef = useRef(null)

  function openPart(part) {
    setMessage('')
    setOpen(part)
  }

  // The button that was used is gone now, so keyboard focus goes to the heading.
  function close() {
    setOpen(null)
    headingRef.current.focus()
  }

  function change(newItems, doneMessage) {
    setMessage(onChange(newItems, doneMessage))
    close()
  }

  function addItem(values) {
    change([...items, { id: `${section.key}-${Date.now()}`, ...values }], t('saved'))
  }

  function editItem(id, values) {
    change(items.map((item) => (item.id === id ? { ...item, ...values } : item)), t('saved'))
  }

  function deleteItem(id) {
    change(items.filter((item) => item.id !== id), t('deleted'))
  }

  function renderItem(item) {
    const name = section.getName(item)

    if (open?.id === item.id && open.action === 'edit') {
      return (
        <ItemForm
          title={t('editItem', { name })}
          fields={section.fields}
          item={item}
          onSave={(values) => editItem(item.id, values)}
          onCancel={close}
        />
      )
    }

    if (open?.id === item.id && open.action === 'delete') {
      return (
        <ConfirmBox
          question={t('deleteQuestion', { name })}
          yesLabel={t('delete')}
          onYes={() => deleteItem(item.id)}
          onNo={close}
        />
      )
    }

    return (
      <div className="editor-row">
        <div className="editor-text">
          <p className="editor-name">{name}</p>
          <p className="small-text">{section.getDetail(item)}</p>
        </div>
        <div className="small-buttons">
          <button
            type="button"
            className="button button-outline"
            aria-label={t('editItem', { name })}
            onClick={() => openPart({ action: 'edit', id: item.id })}
          >
            {t('edit')}
          </button>
          <button
            type="button"
            className="button button-outline"
            aria-label={t('deleteItem', { name })}
            onClick={() => openPart({ action: 'delete', id: item.id })}
          >
            {t('delete')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <Section
      title={section.title}
      detail={t('countAdded', { count: items.length })}
      icon={icons[section.key]}
      headingRef={headingRef}
    >
      {section.note && <p className="small-text">{section.note}</p>}
      <p className="save-message" role="status">{message}</p>

      {items.length === 0 && <p>{section.emptyText}</p>}
      <ul className="editor-list">
        {items.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>

      {open?.action === 'add' ? (
        <ItemForm title={section.addLabel} fields={section.fields} onSave={addItem} onCancel={close} />
      ) : (
        <div className="small-buttons">
          <button type="button" className="button" onClick={() => openPart({ action: 'add' })}>
            {section.addLabel}
          </button>
        </div>
      )}
    </Section>
  )
}
