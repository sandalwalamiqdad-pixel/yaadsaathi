import { existsSync } from 'node:fs'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  window.history.pushState({}, '', '/')
})
afterEach(cleanup)

test.each([
  ['en', 'About YaadSaathi', 'Two glasses of chai with rusk', 'Go to Home', 'For caregivers'],
  ['hi', 'YaadSaathi के बारे में', 'रस्क के साथ दो गिलास चाय', 'होम पर जाएँ', 'देखभाल करने वालों के लिए'],
])('the footer link opens the About page (%s)', (language, title, photo, home, caregivers) => {
  localStorage.setItem('yaadsaathi-data', JSON.stringify({ language }))
  render(<App />)
  fireEvent.click(within(screen.getByRole('contentinfo')).getByRole('link', { name: title }))

  expect(window.location.pathname).toBe('/about')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title)
  expect(existsSync(`public${screen.getByAltText(photo).getAttribute('src')}`)).toBe(true)

  const page = within(screen.getByRole('main'))
  expect(page.getByRole('link', { name: home }).getAttribute('href')).toBe('/')
  expect(page.getByRole('link', { name: caregivers }).getAttribute('href')).toBe('/caregiver')
})
