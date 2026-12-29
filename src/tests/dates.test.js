import { describe, expect, it, test } from 'vitest'
import { getTranslator } from '../i18n/translate.js'
import { formatTime, getClockTime, getDayKey, getLongDate, getPartOfDay, getWeekday, sortByTime } from '../lib/dates.js'

const morning = new Date(2026, 11, 29, 9, 5)

describe('date', () => {
  it('shows the weekday and the full date', () => {
    expect(getWeekday(morning, 'en-IN')).toBe('Tuesday')
    expect(getLongDate(morning, 'en-IN')).toBe('29 December 2026')
  })

  it('shows them in Hindi', () => {
    expect(getWeekday(morning, 'hi-IN')).toBe('मंगलवार')
    expect(getLongDate(morning, 'hi-IN')).toBe('29 दिसंबर 2026')
  })

  it('makes a key for the day and the clock time', () => {
    expect(getDayKey(new Date(2027, 0, 1))).toBe('2027-01-01')
    expect(getClockTime(morning)).toBe('09:05')
  })
})

// The first and last hour of each part of the day.
test.each([
  [4, 'night'],
  [5, 'morning'],
  [11, 'morning'],
  [12, 'afternoon'],
  [16, 'afternoon'],
  [17, 'evening'],
  [20, 'evening'],
  [21, 'night'],
  [0, 'night'],
])('%i:59 is %s', (hour, part) => {
  expect(getPartOfDay(new Date(2026, 11, 29, hour, 59))).toBe(part)
})

test.each([
  ['00:00', '12:00 am', 'रात 12:00 बजे'],
  ['04:59', '4:59 am', 'रात 4:59 बजे'],
  ['09:05', '9:05 am', 'सुबह 9:05 बजे'],
  ['12:00', '12:00 pm', 'दोपहर 12:00 बजे'],
  ['17:00', '5:00 pm', 'शाम 5:00 बजे'],
  ['21:30', '9:30 pm', 'रात 9:30 बजे'],
])('%s is shown as %s and %s', (time, english, hindi) => {
  expect(formatTime(time, getTranslator('en'))).toBe(english)
  expect(formatTime(time, getTranslator('hi'))).toBe(hindi)
})

test('routines are sorted by time without changing the saved list', () => {
  const routines = [{ time: '17:00' }, { time: '08:00' }]
  expect(sortByTime(routines)).toEqual([{ time: '08:00' }, { time: '17:00' }])
  expect(routines[0].time).toBe('17:00')
})
