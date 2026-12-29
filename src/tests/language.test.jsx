import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { demoData } from '../data/demoData.js'
import { translateDemo } from '../i18n/demoText.js'
import { en } from '../i18n/en.js'
import { hi } from '../i18n/hi.js'
import { getTranslator } from '../i18n/translate.js'
import { loadData, saveData } from '../lib/storage.js'

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('the text files', () => {
  test('have the same keys', () => {
    expect(Object.keys(hi)).toEqual(Object.keys(en))
  })

  test('have no empty text and use the same {words}', () => {
    const getGaps = (text) => (text.match(/\{\w+\}/g) || []).sort()
    for (const key of Object.keys(en)) {
      expect(en[key].trim(), key).not.toBe('')
      expect(hi[key].trim(), key).not.toBe('')
      expect(getGaps(hi[key]), key).toEqual(getGaps(en[key]))
    }
  })
})

test('starts in English, and the footer changes and remembers the language', () => {
  openPage('/')
  expect(document.documentElement.lang).toBe('en-IN')
  fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('आज है')
  expect(document.documentElement.lang).toBe('hi-IN')
  expect(loadData().language).toBe('hi')

  openPage('/day')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('मेरा दिन')
  expect(screen.getByRole('button', { name: 'मैंने यह कर लिया: नाश्ता' })).toBeTruthy()
})

test('the caregiver page has the language setting too', () => {
  openPage('/caregiver')
  const main = screen.getByRole('main')
  const button = [...main.querySelectorAll('button')].find((item) => item.textContent === 'हिन्दी')
  fireEvent.click(button)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('देखभाल करने वालों के लिए')
})

test('only demo words are translated, never what the family wrote', () => {
  const data = { ...demoData, routines: [{ id: 'a', time: '08:00', title: 'Water the plants', icon: 'food' }] }
  const shown = translateDemo(data, getTranslator('hi'))
  expect(shown.personName).toBe('डेमो दादाजी')
  expect(shown.routines).toEqual(data.routines)
  expect(translateDemo(shown, getTranslator('en'))).toEqual(data)
})

test.each(['en', 'hi'])('the lost card shows both languages when the site is in "%s"', (language) => {
  saveData({ language })
  openPage('/lost')
  expect(screen.getByText('Please help me.')).toBeTruthy()
  expect(screen.getByText('कृपया मेरी मदद करें।')).toBeTruthy()
  const link = screen.getAllByRole('link').find((item) => item.href.startsWith('https://wa.me/'))
  const message = new URL(link.href).searchParams.get('text')
  expect(message).toContain('My name is Demo Grandpa.')
  expect(message).toContain('मेरा नाम डेमो दादाजी है।')
  expect(message).toContain('00000 00000')
})

describe('read aloud', () => {
  function addVoices(voices) {
    const speechSynthesis = { getVoices: () => voices, speak: vi.fn(), cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', speechSynthesis)
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(text) {
        this.text = text
      }
    })
    return speechSynthesis
  }

  test('is hidden in Hindi when the phone has no Hindi voice', () => {
    addVoices([{ lang: 'en-IN' }])
    openPage('/day')
    expect(screen.getByRole('button', { name: 'Read aloud' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(screen.queryByRole('button', { name: 'सुनें' })).toBeNull()
  })

  test.each(['hi-IN', 'hi_IN'])('uses the Hindi voice "%s"', (lang) => {
    const voice = { lang }
    const speech = addVoices([{ lang: 'en-IN' }, voice])
    saveData({ language: 'hi' })
    openPage('/day')
    fireEvent.click(screen.getByRole('button', { name: 'सुनें' }))
    const sentences = speech.speak.mock.calls.map(([sentence]) => sentence)
    expect(sentences[0].text).toBe('यह आपका दिन है।')
    expect(sentences.every((sentence) => sentence.voice === voice && sentence.lang === 'hi-IN')).toBe(true)
  })
})
