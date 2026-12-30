// The short fade after "I did this" on Today and My Day.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { loadData } from '../lib/storage.js'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 29, 8, 0))
  localStorage.clear()
  window.scrollTo = vi.fn()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  render(<App />)
}

const getFading = () => document.querySelectorAll('.just-done')
const tap = (name) => fireEvent.click(screen.getByRole('button', { name }))

// jsdom has no animations, so React listens there for the older name of this event.
function endFade(card) {
  for (const name of ['animationend', 'webkitAnimationEnd']) {
    fireEvent(card, new Event(name, { bubbles: true }))
  }
}

test.each(['/', '/day'])('on %s only the tapped card fades, once', (path) => {
  openPage(path)
  expect(getFading().length).toBe(0)

  tap('I did this: Breakfast')
  expect(getFading().length).toBe(1)
  expect(getFading()[0].textContent).toContain('Breakfast')
  expect(loadData().done.times).toEqual({ 'routine-1': '08:00' })

  endFade(getFading()[0])
  expect(getFading().length).toBe(0)
  expect(screen.getByRole('button', { name: 'Undo: Breakfast' })).toBeTruthy()

  // Nothing fades when the page is opened again.
  openPage(path)
  expect(getFading().length).toBe(0)
})

test.each(['/', '/day'])('on %s Undo works during the fade and does not fade', (path) => {
  openPage(path)
  tap('I did this: Breakfast')
  tap('Undo: Breakfast')
  expect(getFading().length).toBe(0)
  expect(loadData().done.times).toEqual({})
  expect(screen.getByRole('button', { name: 'I did this: Breakfast' })).toBeTruthy()
})
