import { useEffect, useId, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { checkForm } from '../lib/validate.js'

// Starts with the saved values, or the first option / empty text for a new item.
function getStartValues(fields, item) {
  return Object.fromEntries(
    fields.map(({ name, options }) => [name, item?.[name] ?? options?.[0].value ?? '']),
  )
}

// One form for every list. "fields" says which boxes to show.
export default function ItemForm({ title, fields, item, onSave, onCancel }) {
  const { t } = useLanguage()
  const [values, setValues] = useState(() => getStartValues(fields, item))
  const [errors, setErrors] = useState({})
  const formRef = useRef(null)
  const formId = useId()

  // Forms that can be cancelled were just opened, so move to the first box.
  const wasOpened = Boolean(onCancel)
  useEffect(() => {
    if (wasOpened) formRef.current.elements[0].focus()
  }, [wasOpened])

  function handleSubmit(event) {
    event.preventDefault()
    const cleanValues = Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, value.trim()]),
    )
    const newErrors = checkForm(fields, cleanValues)
    setErrors(newErrors)

    const firstError = Object.keys(newErrors)[0]
    if (firstError) {
      formRef.current.elements[firstError].focus()
    } else {
      onSave(cleanValues)
    }
  }

  return (
    <form className="item-form" ref={formRef} onSubmit={handleSubmit} aria-label={title} noValidate>
      {title && <h3>{title}</h3>}

      {fields.map((field) => (
        <Field
          key={field.name}
          field={field}
          id={`${formId}-${field.name}`}
          value={values[field.name]}
          error={errors[field.name]}
          onChange={(value) => setValues({ ...values, [field.name]: value })}
        />
      ))}

      <div className="small-buttons">
        <button type="submit" className="button">{t('save')}</button>
        {onCancel && (
          <button type="button" className="button button-outline" onClick={onCancel}>{t('cancel')}</button>
        )}
      </div>
    </form>
  )
}

export function Field({ field, id, value, error, onChange }) {
  const inputProps = {
    id,
    name: field.name,
    value,
    onChange: (event) => onChange(event.target.value),
    'aria-invalid': Boolean(error),
    'aria-describedby': `${id}-help`,
  }

  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {field.options ? (
        <select {...inputProps}>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : (
        <input
          {...inputProps}
          type={field.type || 'text'}
          maxLength={field.maxLength || 60}
          required={Boolean(field.required)}
          autoComplete="off"
        />
      )}
      <div id={`${id}-help`}>
        {field.hint && <p className="field-hint">{field.hint}</p>}
        {error && <p className="field-error">{error}</p>}
      </div>
    </div>
  )
}
