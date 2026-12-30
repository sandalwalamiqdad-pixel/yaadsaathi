// The "Easy setup with AI" card, with a pretend AI reply.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { demoData } from '../data/demoData.js'
import { loadData } from '../lib/storage.js'

const DRAFT = {
  routines: [
    { kind: 'food', time: '13:00', part: 'afternoon', task: 'Lunch' },
    { kind: 'walk', time: '', part: 'evening', task: 'Walk in the park' },
    { kind: 'medicine', time: '21:30', part: 'night', task: 'Fakemed 500mg' },
  ],
  family: [{ name: 'Meera', relation: '', note: '<b>Sings</b> with you' }],
}
const MESSAGE = 'Lunch 1 baje dopahar, shaam ko walk'

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  return render(<App />)
}

const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const row = (name) => within(screen.getByRole('group', { name }))
const tick = (name) => fireEvent.click(screen.getByRole('checkbox', { name }))

function writeMessage(text = MESSAGE) {
  openPage('/caregiver')
  click('I agree, continue')
  fireEvent.change(screen.getByLabelText('Your message'), { target: { value: text } })
}

async function openDraft() {
  writeMessage()
  click('Make a draft')
  await screen.findByRole('heading', { name: 'Check the draft' })
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => structuredClone(DRAFT) })))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('explains Google first, and sends nothing before the caregiver agrees', () => {
  openPage('/caregiver')
  expect(screen.getByText(/sent to Google's AI service.*improve its products/)).toBeTruthy()
  expect(screen.getByText(/only made-up details/)).toBeTruthy()
  expect(screen.queryByLabelText('Your message')).toBe(null)
  click('I agree, continue')
  expect(document.activeElement).toBe(screen.getByLabelText('Your message'))
  expect(fetch).not.toHaveBeenCalled()
})

test.each(['/', '/day', '/family', '/music', '/help', '/lost', '/support'])('is not on the page %s', (path) => {
  openPage(path)
  expect(screen.queryByText(/Easy setup with AI/)).toBe(null)
})

test('sends the message once, to our own function', async () => {
  await openDraft()
  expect(fetch).toHaveBeenCalledTimes(1)
  const [url, options] = fetch.mock.calls[0]
  expect(url).toBe('/api/easy-setup')
  expect(JSON.parse(options.body)).toEqual({ message: MESSAGE, language: 'en' })
})

test('an empty message is not sent, and the box takes 600 characters', () => {
  writeMessage('   ')
  click('Make a draft')
  expect(screen.getByText('Please write a message first.')).toBeTruthy()
  expect(fetch).not.toHaveBeenCalled()
  expect(screen.getByLabelText('Your message').maxLength).toBe(600)
})

test('the draft has empty boxes with "Please check", safe medicine words and plain text', async () => {
  await openDraft()
  expect(screen.getAllByRole('checkbox').every((box) => !box.checked)).toBe(true)

  expect(row('Add routine 1').queryByText('Please check')).toBe(null)
  expect(row('Add routine 2').getByLabelText('Time').value).toBe('')
  expect(row('Add routine 2').getByText('Please check')).toBeTruthy()
  expect(row('Add routine 3').getByLabelText('What to do').value).toBe('Night medicine')
  expect(row('Add family member 1').getByText('Please check')).toBeTruthy()
  expect(row('Add family member 1').getByLabelText('Kind note (optional)').value).toBe('<b>Sings</b> with you')
  expect(document.body.innerHTML).not.toContain('Fakemed')
})

test('saves only the ticked rows, only after "Add selected", and keeps the old ones', async () => {
  await openDraft()
  tick('Add routine 2')
  tick('Add family member 1')
  fireEvent.change(row('Add family member 1').getByLabelText('Relation'), { target: { value: 'Sister' } })

  // The time is still missing, so nothing is saved.
  click('Add selected')
  expect(screen.getByText(/fill in the empty boxes/)).toBeTruthy()
  expect(document.activeElement).toBe(row('Add routine 2').getByLabelText('Time'))
  expect(localStorage.getItem('yaadsaathi-data')).toBe(null)

  fireEvent.change(row('Add routine 2').getByLabelText('Time'), { target: { value: '18:00' } })
  click('Add selected')

  const { routines, family } = loadData()
  expect(routines.slice(0, -1)).toEqual(demoData.routines)
  expect(routines.at(-1)).toMatchObject({ title: 'Walk in the park', time: '18:00', icon: 'walk' })
  expect(family.slice(0, -1)).toEqual(demoData.family)
  expect(family.at(-1)).toMatchObject({ name: 'Meera', relation: 'Sister', photo: '' })

  // The added rows are gone from the draft, the others are still there.
  expect(screen.getAllByRole('checkbox')).toHaveLength(2)
  expect(screen.getByText('Saved. You can add the rest or close this.')).toBeTruthy()
  expect(screen.queryByText(/Nothing is saved yet/)).toBe(null)

  openPage('/day')
  expect(screen.getByText('Walk in the park')).toBeTruthy()
  expect(screen.queryByText('Lunch')).toBe(null)
})

test('after adding every row, the empty message box comes back', async () => {
  await openDraft()
  expect(screen.getByText(/Nothing is saved yet/)).toBeTruthy()
  for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box)
  fireEvent.change(row('Add routine 2').getByLabelText('Time'), { target: { value: '18:00' } })
  fireEvent.change(row('Add family member 1').getByLabelText('Relation'), { target: { value: 'Sister' } })
  click('Add selected')

  expect(screen.getByLabelText('Your message').value).toBe('')
  expect(screen.queryByRole('heading', { name: 'Check the draft' })).toBe(null)
  expect(screen.getByText('Saved.')).toBeTruthy()
  expect(loadData().routines).toHaveLength(demoData.routines.length + 3)
})

test('"Close" after adding some rows gives an empty box, and the next draft starts fresh', async () => {
  await openDraft()
  tick('Add routine 1')
  click('Add selected')
  // Changing a row that is left must not bring back "Nothing is saved yet."
  tick('Add routine 3')
  expect(screen.queryByText(/Nothing is saved yet/)).toBe(null)
  click('Close')
  expect(screen.getByLabelText('Your message').value).toBe('')
  expect(loadData().routines).toHaveLength(demoData.routines.length + 1)

  fireEvent.change(screen.getByLabelText('Your message'), { target: { value: MESSAGE } })
  click('Make a draft')
  expect(await screen.findByText(/Nothing is saved yet/)).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Back to my message' })).toBeTruthy()
})

test('the Relation box has its own hint in the draft, not in the Family list', async () => {
  const hint = 'Their relation to the person, for example: Daughter'
  await openDraft()
  expect(row('Add family member 1').getByText(hint)).toBeTruthy()
  click('Add family member')
  expect(screen.getAllByText(hint)).toHaveLength(1)
})

test('asks to tick something first', async () => {
  await openDraft()
  click('Add selected')
  expect(screen.getByText('Please tick what you want to add.')).toBeTruthy()
  expect(localStorage.getItem('yaadsaathi-data')).toBe(null)
})

test('going back keeps the message and saves nothing', async () => {
  await openDraft()
  click('Back to my message')
  expect(screen.getByLabelText('Your message').value).toBe(MESSAGE)
  expect(localStorage.getItem('yaadsaathi-data')).toBe(null)
})

test.each([
  ['an error', async () => ({ ok: false, status: 502 })],
  ['the limit', async () => ({ ok: false, status: 429 })],
  ['no internet', async () => { throw new TypeError('offline') }],
  ['a web page instead of JSON', async () => ({ ok: true, json: async () => JSON.parse('<!doctype html>') })],
])('after %s the text stays', async (name, reply) => {
  fetch.mockImplementation(reply)
  writeMessage()
  click('Make a draft')
  expect(await screen.findByText(/Please add it by hand/)).toBeTruthy()
  expect(screen.getByLabelText('Your message').value).toBe(MESSAGE)
  expect(localStorage.getItem('yaadsaathi-data')).toBe(null)
})

test('an empty draft also says to add it by hand', async () => {
  fetch.mockImplementation(async () => ({ ok: true, json: async () => ({ routines: [], family: [] }) }))
  writeMessage()
  click('Make a draft')
  expect(await screen.findByText(/No routines or family were found.*add it by hand/)).toBeTruthy()
})

test('in Hindi, the old items are not changed to Hindi words', async () => {
  localStorage.setItem('yaadsaathi-data', JSON.stringify({ language: 'hi' }))
  openPage('/caregiver')
  click('मैं सहमत हूँ, आगे बढ़ें')
  fireEvent.change(screen.getByLabelText('आपका संदेश'), { target: { value: 'दोपहर 1 बजे खाना' } })
  click('ड्राफ़्ट बनाएँ')
  await screen.findByRole('heading', { name: 'ड्राफ़्ट जाँचें' })
  tick('काम 3 जोड़ें')
  click('चुने हुए जोड़ें')
  expect(loadData().routines.slice(0, 3)).toEqual(demoData.routines)
  expect(loadData().routines[3].title).toBe('रात की दवा')
  expect(loadData().family).toEqual(demoData.family)
})

test('there is no mic button without speech support', () => {
  writeMessage()
  expect(screen.queryByRole('button', { name: 'Speak' })).toBe(null)
})

test('the mic only fills the box, up to 600 characters', async () => {
  let mic
  vi.stubGlobal('webkitSpeechRecognition', class {
    constructor() { mic = this }
    start() {}
    stop() { this.onend() }
    abort() {}
  })
  const say = (words) => act(() => mic.onresult({ resultIndex: 0, results: [[{ transcript: words }]] }))

  writeMessage('Lunch')
  click('Speak')
  expect(mic.lang).toBe('en-IN')
  say('at one')
  expect(screen.getByLabelText('Your message').value).toBe('Lunch at one')

  // While listening, "Make a draft" only stops the mic.
  click('Make a draft')
  expect(fetch).not.toHaveBeenCalled()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Speak' })).toBeTruthy())

  click('Speak')
  say('a'.repeat(700))
  expect(screen.getByLabelText('Your message').value).toHaveLength(600)
  act(() => { mic.onerror({ error: 'not-allowed' }); mic.onend() })
  expect(screen.getByText(/Could not hear you/)).toBeTruthy()
})
