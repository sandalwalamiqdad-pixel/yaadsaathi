import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { en } from '../i18n/en.js'
import { hi } from '../i18n/hi.js'
import { getDayState } from '../lib/routines.js'
import { saveData } from '../lib/storage.js'

const at = (hour, minute) => new Date(2026, 11, 29, hour, minute)
const breakfast = { id: 'a', time: '08:00', title: 'Breakfast', icon: 'food' }
const medicine = { id: 'b', time: '09:00', title: 'Morning medicine', icon: 'medicine' }
const walk = { id: 'c', time: '17:00', title: 'Evening walk', icon: 'walk' }
const notDone = { date: '', times: {} }
const LATE = 'Morning medicine: Please ask your family before taking this.'

describe('getDayState', () => {
  test.each([
    [at(7, 59), 'next', breakfast],
    [at(8, 0), 'now', breakfast],
    [at(9, 0), 'now', breakfast],
    [at(9, 1), 'next', walk],
    [at(18, 1), 'left', undefined],
  ])('at %s it is "%s"', (now, kind, routine) => {
    const state = getDayState({ routines: [walk, breakfast], done: notDone }, now)
    expect(state.kind).toBe(kind)
    expect(state.routine).toBe(routine)
  })

  test('what was done yesterday does not count today', () => {
    const done = { date: '2026-12-28', times: { a: '08:05' } }
    expect(getDayState({ routines: [breakfast], done }, at(20, 0)).kind).toBe('left')
  })

  test.each(['BP tablet', 'Morning meds', 'सुबह की दवाई', 'गोलियाँ'])(
    '"%s" is a medicine even with the clock picture',
    (title) => {
      const routine = { ...medicine, title, icon: 'clock' }
      const lateAt = (now) => getDayState({ routines: [routine], done: notDone }, now).lateMedicines
      expect(lateAt(at(10, 0))).toEqual([])
      expect(lateAt(at(10, 1))).toEqual([routine])
    },
  )
})

describe('the pages', () => {
  function openPage(path, now) {
    cleanup()
    vi.setSystemTime(now)
    window.history.pushState({}, '', path)
    render(<App />)
    return screen.getByRole('main').textContent
  }

  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    window.scrollTo = vi.fn()
    saveData({ routines: [breakfast, medicine, walk] })
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  test('Today shows a started routine as Now', () => {
    openPage('/', at(8, 30))
    expect(screen.getByRole('heading', { name: 'Now' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'I did this: Breakfast' })).toBeTruthy()
  })

  test('after "I did this", Undo stays for a while and then the next routine is shown', () => {
    openPage('/', at(8, 30))
    fireEvent.click(screen.getByRole('button', { name: 'I did this: Breakfast' }))
    expect(screen.getByRole('button', { name: 'Undo: Breakfast' })).toBeTruthy()
    act(() => vi.advanceTimersByTime(6 * 60_000))
    expect(screen.getByRole('heading', { name: 'Next' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'I did this: Morning medicine' })).toBeTruthy()
  })

  test('Today shows what is left and a link to My Day, but never offers a late medicine', () => {
    const text = openPage('/', at(21, 0))
    expect(text).toContain('Some things are still on your list')
    expect(text).toContain(LATE)
    expect(screen.queryByRole('button', { name: /I did this/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'See My Day' }).getAttribute('href')).toBe('/day')
  })

  test('Today says all is done only when every routine is done', () => {
    const date = '2026-12-29'
    saveData({ done: { date, times: { a: '08:00', b: '09:00' } } })
    expect(openPage('/', at(21, 0))).not.toContain('Everything for today is done')
    saveData({ done: { date, times: { a: '08:00', b: '09:00', c: '17:00' } } })
    expect(openPage('/', at(21, 0))).toContain('Everything for today is done')
  })

  test('Today says nothing is planned when there are no routines', () => {
    saveData({ routines: [] })
    expect(openPage('/', at(9, 0))).toContain('Nothing is planned for today')
  })

  test('My Day asks to check with the family only for the late medicine', () => {
    expect(openPage('/day', at(10, 0))).not.toContain('Please ask your family')
    openPage('/day', at(10, 1))
    expect(screen.getAllByText('Please ask your family before taking this.')).toHaveLength(1)
  })

  test('works in Hindi', () => {
    saveData({ language: 'hi' })
    const text = openPage('/', at(21, 0))
    expect(text).toContain(hi.stillOnList)
    expect(text).toContain(`सुबह की दवा: ${hi.askFamilyFirst}`)
    expect(openPage('/day', at(21, 0))).toContain(hi.askFamilyFirst)
  })
})

test('no text says "you forgot" or "missed"', () => {
  expect(Object.values(en).join(' ')).not.toMatch(/forgot|missed/i)
  expect(Object.values(hi).join(' ')).not.toMatch(/भूल|छूट/)
})
