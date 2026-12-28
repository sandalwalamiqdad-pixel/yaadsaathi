import { isWebLink } from './links.js'

// Each check returns a friendly message, or '' when the answer is fine.
export function checkSongLink(link) {
  if (link === '' || isWebLink(link)) return ''
  return 'Please use a full web link that starts with https://'
}

export function checkPhone(phone) {
  const digitCount = phone.replace(/\D/g, '').length
  const hasOnlyPhoneCharacters = /^\+?[\d\s()-]+$/.test(phone)
  if (hasOnlyPhoneCharacters && digitCount >= 3 && digitCount <= 15) return ''
  return 'Please write a phone number using digits, like 00000 00000.'
}

// Checks every field of a form. Returns messages by field name.
export function checkForm(fields, values) {
  const errors = {}
  for (const field of fields) {
    const value = values[field.name]
    const message =
      field.required && value === '' ? field.required : field.check?.(value)
    if (message) errors[field.name] = message
  }
  return errors
}
