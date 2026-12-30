// The order and icons of the caregiver page, and the drawings on the Music page.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import App from '../App.jsx'
import { demoData } from '../data/demoData.js'
import { saveData } from '../lib/storage.js'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

function open(path) {
  window.history.pushState({}, '', path)
  return render(<App />).container
}

test.each([
  ['en', 'Easy setup with AI', 'Write one message. AI makes a draft. You check it.'],
  ['hi', 'AI से आसान शुरुआत', 'एक संदेश लिखें। AI ड्राफ़्ट बनाएगा। आप उसे जाँचें।'],
])('Easy setup is the first closed section, in %s', (language, title, line) => {
  saveData({ language })
  const sections = [...open('/caregiver').querySelectorAll('details')]
  expect(sections[0].querySelector('h2').textContent).toBe(title)
  expect(sections[0].querySelector('summary').textContent).toBe(title + line)
  expect(sections[0].open).toBe(false)
})

test('every section has its own icon, hidden from screen readers', () => {
  const icons = [...open('/caregiver').querySelectorAll('details')]
    .map((section) => section.querySelector('.section-icon svg'))
  expect(icons.length).toBe(10)
  for (const icon of icons) expect(icon.getAttribute('aria-hidden')).toBe('true')
  expect(new Set(icons.map((icon) => icon.innerHTML)).size).toBe(10)
})

const getDrawings = (page) => [...page.querySelectorAll('.song .soft-icon')].map((drawing) => drawing.innerHTML)

test.each(['en', 'hi'])('each demo song has its own drawing, in %s', (language) => {
  saveData({ language })
  const drawings = getDrawings(open('/music'))
  expect(new Set(drawings).size).toBe(4)
  for (const drawing of drawings) expect(drawing).toContain('aria-hidden="true"')
})

test('added and renamed songs get the music note, and the button names stay the same', () => {
  const [bhajan, film, flute, wedding] = demoData.songs
  saveData({
    songs: [bhajan, { ...film, title: 'Birthday song' }, flute, wedding, { id: 'songs-1', title: 'Our song', link: 'https://example.com' }],
  })
  const drawings = getDrawings(open('/music'))
  expect(drawings[1]).toBe(drawings[4])
  expect(new Set(drawings).size).toBe(4)
  expect(screen.getByRole('button', { name: 'Play Morning bhajan' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Play Our song' })).toBeTruthy()
})
