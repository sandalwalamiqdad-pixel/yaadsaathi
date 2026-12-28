import { describe, expect, it, test } from 'vitest'
import { formatTime, getClockTime, getDayKey, getLongDate, getPartOfDay, getWeekday, sortByTime } from '../lib/dates.js'

const morning = new Date(2026, 11, 29, 9, 5)

describe('date', () => {
  it('shows the weekday and the full date', () => {
    expect(getWeekday(morning)).toBe('Tuesday')
    expect(getLongDate(morning)).toBe('29 December 2026')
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
  ['00:00', '12:00 am'],
  ['09:05', '9:05 am'],
  ['12:00', '12:00 pm'],
  ['17:00', '5:00 pm'],
])('%s is shown as %s', (time, shown) => {
  expect(formatTime(time)).toBe(shown)
})

test('routines are sorted by time without changing the saved list', () => {
  const routines = [{ time: '17:00' }, { time: '08:00' }]
  expect(sortByTime(routines)).toEqual([{ time: '08:00' }, { time: '17:00' }])
  expect(routines[0].time).toBe('17:00')
})
