import { expect, test } from 'vitest'
import { getTranslator } from '../i18n/translate.js'
import { getCallLink, getWhatsAppLink, isDemoNumber, isWebLink } from '../lib/links.js'
import { checkPhone, checkSongLink } from '../lib/validate.js'

const t = getTranslator('en')

test.each(['https://example.com/song', 'http://example.com'])('accepts the song link %s', (link) => {
  expect(isWebLink(link)).toBe(true)
  expect(checkSongLink(link, t)).toBe('')
})

test.each(['javascript:alert(1)', 'data:text/html,hi', 'file:///song.mp3', 'example.com', 'my song'])(
  'refuses the song link %s',
  (link) => {
    expect(isWebLink(link)).toBe(false)
    expect(checkSongLink(link, t)).not.toBe('')
  },
)

test('a song may have no link yet', () => {
  expect(checkSongLink('', t)).toBe('')
})

test('knows the demo number and checks phone numbers', () => {
  expect(isDemoNumber('00000 00000')).toBe(true)
  expect(isDemoNumber('112')).toBe(false)
  expect(checkPhone('00000 00000', t)).toBe('')
  expect(checkPhone('call me', t)).not.toBe('')
})

test('makes safe call and WhatsApp links', () => {
  expect(getCallLink('8585 990 990')).toBe('tel:8585990990')
  expect(getWhatsAppLink('Help me & call #1')).toBe('https://wa.me/?text=Help%20me%20%26%20call%20%231')
})
