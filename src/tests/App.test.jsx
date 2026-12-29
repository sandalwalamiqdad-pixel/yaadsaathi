import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  render(<App />)
}

beforeEach(() => {
  localStorage.clear()
  // The pretend browser cannot scroll.
  window.scrollTo = vi.fn()
})
afterEach(cleanup)

test('a caregiver adds a routine and it can be marked as done', () => {
  openPage('/caregiver')
  fireEvent.click(screen.getByRole('button', { name: 'Add routine' }))
  fireEvent.change(screen.getByLabelText('What to do'), { target: { value: 'Water the plants' } })
  fireEvent.change(screen.getByLabelText('Time'), { target: { value: '08:30' } })
  fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0])
  expect(screen.getByText('Saved.')).toBeTruthy()

  openPage('/day')
  fireEvent.click(screen.getByRole('button', { name: 'I did this: Water the plants' }))
  expect(screen.getByText(/^Done at/)).toBeTruthy()

  // Opening the page again is like a refresh: it must still be done.
  openPage('/day')
  expect(screen.getByRole('button', { name: 'Undo: Water the plants' })).toBeTruthy()
})

test('the WhatsApp reminder is shown only for routines that are not done', () => {
  openPage('/day')
  fireEvent.click(screen.getByRole('button', { name: 'I did this: Breakfast' }))

  openPage('/caregiver')
  expect(screen.queryByRole('link', { name: 'Send reminder on WhatsApp: Breakfast' })).toBeNull()
  expect(screen.getByRole('link', { name: 'Send reminder on WhatsApp: Evening walk' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Add to phone calendar: Breakfast' })).toBeTruthy()
})

test('the Next card on Today can be marked as done and undone', () => {
  localStorage.setItem('yaadsaathi-data', JSON.stringify({
    routines: [{ id: 'a', time: '23:59', title: 'Evening prayer', icon: 'clock' }],
  }))
  openPage('/')
  fireEvent.click(screen.getByRole('button', { name: 'I did this: Evening prayer' }))
  expect(screen.getByText(/^Done at/)).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Undo: Evening prayer' }))
  expect(screen.getByRole('button', { name: 'I did this: Evening prayer' })).toBeTruthy()
})
