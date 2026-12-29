import { describe, expect, it, test } from 'vitest'
import { getTranslator } from '../i18n/translate.js'
import { getCalendarFile, getCalendarFileLink, getGoogleCalendarLink, getReminderLink, getReminderMessage } from '../lib/reminders.js'

const t = getTranslator('en')
const now = new Date(2026, 11, 29, 10, 0)
const site = 'https://example.com'
const walk = { id: 'routine-3', time: '17:00', title: 'Evening walk' }

// Joins long lines again, the way a calendar app reads them.
function readLines(file) {
  return file.replaceAll('\r\n ', '').split('\r\n')
}

test('the Google Calendar link has the title, time, daily repeat and link to My Day', () => {
  const link = new URL(getGoogleCalendarLink(walk, now, site, t))
  expect(link.origin + link.pathname).toBe('https://calendar.google.com/calendar/render')
  expect(link.searchParams.get('action')).toBe('TEMPLATE')
  expect(link.searchParams.get('text')).toBe('Evening walk')
  expect(link.searchParams.get('dates')).toBe('20261229T170000/20261229T171500')
  expect(link.searchParams.get('recur')).toBe('RRULE:FREQ=DAILY')
  expect(link.searchParams.get('details')).toContain('https://example.com/day')
})

test('special characters in a title stay in the title', () => {
  const link = new URL(getGoogleCalendarLink({ ...walk, title: 'Tea & snacks #1' }, now, site, t))
  expect(link.searchParams.get('text')).toBe('Tea & snacks #1')
})

test('a reminder near midnight ends on the next day', () => {
  const late = { ...walk, time: '23:50' }
  expect(getCalendarFile(late, new Date(2026, 11, 31, 10), site, t)).toContain('DTEND:20270101T000500')
})

describe('.ics file', () => {
  it('repeats every day and shows an alert at the routine time', () => {
    const lines = readLines(getCalendarFile(walk, now, site, t))
    expect(lines).toEqual(
      expect.arrayContaining([
        'BEGIN:VCALENDAR',
        'SUMMARY:Evening walk',
        'DTSTART:20261229T170000',
        'DTEND:20261229T171500',
        'RRULE:FREQ=DAILY',
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'URL:https://example.com/day',
        'END:VCALENDAR',
      ]),
    )
  })

  it('keeps commas, long titles and Hindi letters safe', () => {
    const title = `Tea, fruit; ${'शाम की सैर '.repeat(8)}`.trim()
    const file = getCalendarFile({ ...walk, title }, now, site, t)
    const longest = Math.max(...file.split('\r\n').map((line) => new TextEncoder().encode(line).length))
    expect(longest).toBeLessThanOrEqual(75)
    expect(readLines(file)).toContain(`SUMMARY:${title.replace(',', '\\,').replace(';', '\\;')}`)
  })

  it('can be downloaded without changes', () => {
    const link = getCalendarFileLink(walk, now, site, t)
    expect(link.startsWith('data:text/calendar;charset=utf-8,')).toBe(true)
    expect(decodeURIComponent(link.split('utf-8,')[1])).toBe(getCalendarFile(walk, now, site, t))
  })
})

test('the WhatsApp message is kind and links to My Day', () => {
  const message = getReminderMessage(walk, 'Demo Grandpa', site, t)
  expect(message).toBe(
    'Hello Demo Grandpa. This is a gentle reminder for today: Evening walk, 5:00 pm. ' +
      'You can see your day here: https://example.com/day With love from your family.',
  )
  expect(message).not.toMatch(/forgot|missed|failed|wrong/i)
  expect(getReminderLink(walk, 'Demo Grandpa', site, t)).toBe(`https://wa.me/?text=${encodeURIComponent(message)}`)
})

test('reminders can be in Hindi', () => {
  const hi = getTranslator('hi')
  const hindiWalk = { ...walk, title: 'शाम की सैर' }
  expect(getReminderMessage(hindiWalk, 'डेमो दादाजी', site, hi)).toBe(
    'नमस्ते डेमो दादाजी। आज के लिए एक प्यार भरा रिमाइंडर: शाम की सैर, शाम 5:00 बजे। ' +
      'अपना दिन यहाँ देखें: https://example.com/day आपके परिवार की ओर से ढेर सारा प्यार।',
  )
  const link = new URL(getGoogleCalendarLink(hindiWalk, now, site, hi))
  expect(link.searchParams.get('details')).toContain('अपना दिन देखें: https://example.com/day')
  expect(readLines(getCalendarFile(hindiWalk, now, site, hi))).toContain('SUMMARY:शाम की सैर')
})
