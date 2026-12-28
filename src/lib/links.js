// Only normal web links are allowed for songs.
export function isWebLink(link) {
  try {
    return ['http:', 'https:'].includes(new URL(link).protocol)
  } catch {
    return false
  }
}

function getDigits(phone) {
  return phone.replace(/\D/g, '')
}

export function isDemoNumber(phone) {
  return getDigits(phone) === '0000000000'
}

export function getCallLink(phone) {
  const plus = phone.trim().startsWith('+') ? '+' : ''
  return `tel:${plus}${getDigits(phone)}`
}

export function getWhatsAppLink(message) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}
