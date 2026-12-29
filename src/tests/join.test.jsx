import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { cloud, NOT_SET_UP, UNAVAILABLE, WRONG_LINK } from '../lib/cloud.js'
import { getDayKey } from '../lib/dates.js'
import { getSharedData, loadConnection, loadData, saveData, saveDone, startConnection } from '../lib/storage.js'
import { sync } from '../lib/sync.js'

const CODE = 'fake-secret-code'
const walk = { id: 'routine-9', time: '18:00', title: 'Park walk', icon: 'walk' }
let online

function openLinkPage(hash = `#${CODE}`) {
  cleanup()
  window.history.pushState({}, '', `/join${hash}`)
  return render(<StrictMode><App /></StrictMode>)
}

const seeToday = () => waitFor(() => expect(window.location.pathname).toBe('/'))

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  online = { data: { ...getSharedData(), personName: 'Demo Nana', routines: [walk] }, done: {} }
  vi.spyOn(cloud, 'getFamily').mockImplementation(async (code) =>
    [CODE, 'another-code'].includes(code) ? { ok: true, value: structuredClone(online) } : { ok: false, reason: WRONG_LINK })
  vi.spyOn(cloud, 'saveFamily').mockResolvedValue({ ok: true })
  vi.spyOn(cloud, 'setDone').mockResolvedValue({ ok: true })
})

afterEach(async () => {
  cleanup()
  await sync()
  vi.restoreAllMocks()
})

test('a new phone connects without questions and shows Today', async () => {
  online.done = { [walk.id]: new Date().toISOString() }
  openLinkPage()
  // The code leaves the address bar before the answer comes.
  expect(window.location.href).not.toContain(CODE)
  await seeToday()
  expect(loadConnection().code).toBe(CODE)
  expect(loadData()).toMatchObject({ personName: 'Demo Nana', routines: [walk], done: { date: getDayKey(new Date()) } })
  expect(Object.keys(loadData().done.times)).toEqual([walk.id])
  expect(cloud.saveFamily).not.toHaveBeenCalled()
  expect(document.body.innerHTML).not.toContain(CODE)
})

test('a new phone starts in the language of the caregiver', async () => {
  online.data.language = 'hi'
  openLinkPage()
  await seeToday()
  await waitFor(() => expect(screen.getAllByText('मेरा परिवार').length).toBeGreaterThan(0))
  expect(loadData().language).toBe('hi')
})

test('asks before replacing other data, and "Keep" changes nothing', async () => {
  saveData({ personName: 'Demo Uncle' })
  openLinkPage()
  expect(await screen.findByText(/already has other information/)).toBeTruthy()
  expect(loadData().personName).toBe('Demo Uncle')
  fireEvent.click(screen.getByRole('button', { name: 'Keep' }))
  await seeToday()
  expect(loadData().personName).toBe('Demo Uncle')
  expect(loadConnection()).toBe(null)
})

test('"Replace" uses the data from the link', async () => {
  saveData({ personName: 'Demo Uncle' })
  openLinkPage()
  fireEvent.click(await screen.findByRole('button', { name: 'Replace' }))
  await seeToday()
  expect(loadData().personName).toBe('Demo Nana')
  expect(loadConnection().code).toBe(CODE)
})

test('does not ask if the data is the same in another order', async () => {
  saveData({ personName: 'Demo Nana', routines: [walk] })
  online.data.routines = [Object.fromEntries(Object.entries(walk).reverse())]
  openLinkPage()
  await seeToday()
  expect(loadConnection().code).toBe(CODE)
})

test('a phone connected to another family is asked first', async () => {
  startConnection('another-code')
  openLinkPage()
  expect(await screen.findByText(/already has other information/)).toBeTruthy()
})

test('opening the same link again keeps unsent taps', async () => {
  cloud.getFamily.mockResolvedValue({ ok: false, reason: UNAVAILABLE })
  cloud.setDone.mockResolvedValue({ ok: false, reason: UNAVAILABLE })
  startConnection(CODE)
  saveDone(loadData().done, 'routine-1', true, new Date())
  openLinkPage()
  await seeToday()
  expect(loadConnection().done).toHaveLength(1)
})

test('a wrong link shows the kind message and changes nothing', async () => {
  openLinkPage('#wrong-code')
  expect(await screen.findByText('This link does not work. Please ask your family for a new one.')).toBeTruthy()
  expect(loadConnection()).toBe(null)
  expect(loadData().personName).toBe('Demo Grandpa')
  // The right link then works in the same window.
  act(() => {
    window.location.hash = CODE
  })
  await seeToday()
  expect(loadConnection().code).toBe(CODE)
})

test('without internet it offers "Try again"', async () => {
  cloud.getFamily.mockResolvedValue({ ok: false, reason: UNAVAILABLE })
  openLinkPage()
  const button = await screen.findByRole('button', { name: 'Try again' })
  expect(screen.getByText('Please check the internet and try again.')).toBeTruthy()

  cloud.getFamily.mockImplementation(async () => ({ ok: true, value: structuredClone(online) }))
  fireEvent.click(button)
  await seeToday()
  expect(loadConnection().code).toBe(CODE)
})

test('says kindly what to do without a code, without keys, or if nothing can be saved', async () => {
  openLinkPage('')
  expect(screen.getByText('Please open the link from your family again.')).toBeTruthy()

  cloud.getFamily.mockResolvedValue({ ok: false, reason: NOT_SET_UP })
  openLinkPage()
  expect(await screen.findByText(/not available on this website/)).toBeTruthy()

  cloud.getFamily.mockImplementation(async () => ({ ok: true, value: structuredClone(online) }))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  openLinkPage()
  expect(await screen.findByText(/open the link in another browser/)).toBeTruthy()
})
