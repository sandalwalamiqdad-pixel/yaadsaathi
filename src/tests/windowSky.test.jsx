import { existsSync } from 'node:fs'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'

const words = {
  morning: { en: 'It is morning', hi: 'अभी सुबह है' },
  afternoon: { en: 'It is afternoon', hi: 'अभी दोपहर है' },
  evening: { en: 'It is evening', hi: 'अभी शाम है' },
  night: { en: 'It is night', hi: 'अभी रात है' },
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  window.history.pushState({}, '', '/')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function openToday(hour, minute, language) {
  localStorage.setItem('yaadsaathi-data', JSON.stringify({ language }))
  vi.useFakeTimers({ now: new Date(2026, 11, 29, hour, minute) })
  render(<App />)
}

function expectPart(part, language) {
  expect(screen.getByText(words[part][language])).toBeTruthy()
  const picture = document.querySelector('.hero img').getAttribute('src')
  expect(picture).toBe(`/images/home-together-${part}.svg`)
  expect(existsSync(`public${picture}`)).toBe(true)
}

// The first and last minute of each part of the day
test.each([
  [5, 0, 'morning'],
  [11, 59, 'morning'],
  [12, 0, 'afternoon'],
  [16, 59, 'afternoon'],
  [17, 0, 'evening'],
  [20, 59, 'evening'],
  [21, 0, 'night'],
  [0, 0, 'night'],
  [4, 59, 'night'],
])('at %i:%i the window and the text both show %s', (hour, minute, part) => {
  openToday(hour, minute, 'en')
  expectPart(part, 'en')
  cleanup()
  openToday(hour, minute, 'hi')
  expectPart(part, 'hi')
})

test('the window and the text change together while the page is open', () => {
  openToday(16, 59, 'en')
  expectPart('afternoon', 'en')
  act(() => vi.advanceTimersByTime(2 * 60 * 1000))
  expectPart('evening', 'en')
})
