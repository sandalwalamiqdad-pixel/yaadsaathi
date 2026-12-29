import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { cloud, NOT_SET_UP, UNAVAILABLE } from '../lib/cloud.js'
import { getClockTime } from '../lib/dates.js'
import { loadConnection, loadData, saveDone, startConnection } from '../lib/storage.js'
import { sync } from '../lib/sync.js'

const CODE = 'fake-secret-code'
const LINK = `${window.location.origin}/join#${CODE}`
let online

function openCaregiverPage() {
  cleanup()
  window.history.pushState({}, '', '/caregiver')
  return render(<App />)
}

const agree = () => fireEvent.click(screen.getByRole('button', { name: 'I agree, connect phones' }))

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  online = null
  vi.spyOn(cloud, 'createFamily').mockImplementation(async (data) => {
    online = { data, done: {} }
    return { ok: true, value: CODE }
  })
  vi.spyOn(cloud, 'getFamily').mockImplementation(async () => ({ ok: true, value: structuredClone(online) }))
  vi.spyOn(cloud, 'saveFamily').mockImplementation(async (code, data) => {
    online.data = data
    return { ok: true }
  })
  vi.spyOn(cloud, 'setDone').mockImplementation(async (code, { routineId, doneAt }) => {
    online.done[routineId] = doneAt
    return { ok: true }
  })
  vi.spyOn(cloud, 'deleteFamily').mockResolvedValue({ ok: true })
})

afterEach(async () => {
  cleanup()
  await sync()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('nothing is sent before the caregiver agrees', async () => {
  openCaregiverPage()
  expect(screen.getByText(/Nothing is sent before you agree/)).toBeTruthy()
  expect(screen.getByText(/only made-up names and numbers/)).toBeTruthy()
  await act(() => sync())
  for (const name of Object.keys(cloud)) expect(cloud[name], name).not.toHaveBeenCalled()
  expect(screen.queryByText(LINK)).toBe(null)
})

test('after agreeing it shows the link, the warning, Copy and WhatsApp', async () => {
  const writeText = vi.fn(async () => {})
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  openCaregiverPage()
  agree()
  // A second tap must not make a second family.
  fireEvent.click(screen.getByRole('button', { name: 'Connecting...' }))

  expect(await screen.findByText(LINK)).toBeTruthy()
  expect(cloud.createFamily).toHaveBeenCalledTimes(1)
  expect(screen.getByText(/Anyone who has it can see and change/)).toBeTruthy()
  expect(document.activeElement.textContent).toBe('Connect phones')

  const shareLink = screen.getByRole('link', { name: 'Share on WhatsApp' }).href
  expect(new URL(shareLink).searchParams.get('text')).toContain(LINK)

  fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
  expect(await screen.findByText('Link copied.')).toBeTruthy()
  expect(writeText).toHaveBeenCalledWith(LINK)

  // The link is still there after opening the page again.
  openCaregiverPage()
  expect(screen.getByText(LINK)).toBeTruthy()
})

test('if copying is not allowed, it says how to copy by hand', async () => {
  startConnection(CODE)
  online = { data: loadData(), done: {} }
  vi.stubGlobal('navigator', { ...navigator, clipboard: undefined })
  openCaregiverPage()
  fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
  expect(await screen.findByText(/Press and hold the link/)).toBeTruthy()
})

test('what is already done today is sent and stays on this phone', async () => {
  const clickedAt = new Date()
  const done = saveDone(loadData().done, 'routine-1', true, clickedAt)
  saveDone(done, 'routine-2', true, clickedAt)
  openCaregiverPage()
  agree()
  await screen.findByText(LINK)
  await waitFor(() => expect(loadConnection()).toMatchObject({ family: null, done: [] }))
  await act(() => sync())

  const time = getClockTime(clickedAt)
  expect(loadData().done.times).toEqual({ 'routine-1': time, 'routine-2': time })
  expect(getClockTime(new Date(online.done['routine-1']))).toBe(time)
})

test.each([
  [UNAVAILABLE, /check the internet and try again/],
  [NOT_SET_UP, /not available on this website/],
])('says kindly what to do for "%s"', async (reason, text) => {
  cloud.createFamily.mockResolvedValue({ ok: false, reason })
  openCaregiverPage()
  agree()
  expect(await screen.findByText(text)).toBeTruthy()
  expect(screen.getByRole('button', { name: 'I agree, connect phones' })).toBeTruthy()
  expect(loadConnection()).toBe(null)
})

test('if this browser cannot remember the code, the online data is deleted', async () => {
  openCaregiverPage()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full') })
  agree()
  expect(await screen.findByText(/cannot remember the connection/)).toBeTruthy()
  expect(cloud.deleteFamily).toHaveBeenCalledWith(CODE)
})
