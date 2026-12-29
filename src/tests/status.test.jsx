import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { cloud, UNAVAILABLE, WRONG_LINK } from '../lib/cloud.js'
import {
  getSharedData, loadConnection, loadData, saveData, startConnection, updateConnection,
} from '../lib/storage.js'
import { sync } from '../lib/sync.js'

const CODE = 'fake-secret-code'
const ALL_STATUSES = /Saved online|Saved on this phone|Not connected/
const noAnswer = { ok: false, reason: UNAVAILABLE }
let online

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  return render(<App />)
}

const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const seeStatus = (text) =>
  waitFor(() => expect(screen.getByText(ALL_STATUSES).textContent).toBe(text))

function goOffline() {
  for (const name of Object.keys(cloud)) cloud[name].mockResolvedValue(noAnswer)
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  online = { data: getSharedData(), done: {} }
  for (const name of Object.keys(cloud)) vi.spyOn(cloud, name).mockResolvedValue({ ok: true })
  cloud.getFamily.mockImplementation(async () => ({ ok: true, value: structuredClone(online) }))
  cloud.saveFamily.mockImplementation(async (code, data) => {
    online.data = data
    return { ok: true }
  })
})

afterEach(async () => {
  cleanup()
  await sync()
  vi.restoreAllMocks()
})

test('shows "Not connected" before connecting', async () => {
  openPage('/caregiver')
  await seeStatus('Not connected')
  expect(screen.getByRole('button', { name: 'Reset demo data' })).toBeTruthy()
})

test('shows "Saved online", and "Saved on this phone" while there is no internet', async () => {
  startConnection(CODE)
  openPage('/caregiver')
  await seeStatus('Saved online')

  const { getFamily, saveFamily } = cloud
  const answers = [getFamily.getMockImplementation(), saveFamily.getMockImplementation()]
  goOffline()
  act(() => { saveData({ personName: 'Demo Nana' }) })
  await seeStatus('Saved on this phone')

  getFamily.mockImplementation(answers[0])
  saveFamily.mockImplementation(answers[1])
  fireEvent(window, new Event('online'))
  await seeStatus('Saved online')
  expect(online.data.personName).toBe('Demo Nana')
})

test('without internet the status changes even if nothing is waiting', async () => {
  startConnection(CODE)
  goOffline()
  openPage('/caregiver')
  await seeStatus('Saved on this phone')
})

test('refused data shows "Saved on this phone"', async () => {
  startConnection(CODE)
  cloud.saveFamily.mockResolvedValue({ ok: false, reason: 'data_too_large' })
  openPage('/caregiver')
  act(() => { saveData({ personName: 'Demo Nana' }) })
  await act(() => sync())
  await seeStatus('Saved on this phone')
})

test.each(['/', '/day', '/family', '/music', '/help', '/lost'])(
  'the patient page %s shows no status or error',
  async (path) => {
    startConnection(CODE)
    goOffline()
    openPage(path)
    const before = document.body.textContent
    await act(() => sync())
    expect(document.body.textContent).toBe(before)
    expect(screen.queryByText(ALL_STATUSES)).toBe(null)
    expect(screen.queryByRole('alert')).toBe(null)
  },
)

test('disconnect asks first, then keeps the data here and online', async () => {
  startConnection(CODE)
  saveData({ personName: 'Demo Nana' })
  openPage('/caregiver')
  await seeStatus('Saved online')

  click('Disconnect this phone')
  expect(document.activeElement.textContent).toBe('Keep')
  click('Keep')
  expect(loadConnection().code).toBe(CODE)

  click('Disconnect this phone')
  click('Disconnect')
  await seeStatus('Not connected')
  expect(screen.getByText('This phone is disconnected.')).toBeTruthy()
  expect(document.body.innerHTML).not.toContain(CODE)
  expect(loadData().personName).toBe('Demo Nana')
  expect(cloud.deleteFamily).not.toHaveBeenCalled()
})

test('delete asks first, then deletes only the online data', async () => {
  startConnection(CODE)
  saveData({ personName: 'Demo Nana' })
  openPage('/caregiver')
  click('Delete online data')
  expect(cloud.deleteFamily).not.toHaveBeenCalled()
  // "Delete" is also on each list, so look inside the question.
  fireEvent.click(screen.getByRole('group', { name: /Delete everything/ }).querySelector('button'))
  expect(await screen.findByText('The online data is deleted.')).toBeTruthy()
  expect(cloud.deleteFamily).toHaveBeenCalledWith(CODE)
  expect(loadConnection()).toBe(null)
  expect(loadData().personName).toBe('Demo Nana')
})

test('without internet nothing is deleted, and it says so', async () => {
  startConnection(CODE)
  goOffline()
  openPage('/caregiver')
  click('Delete online data')
  fireEvent.click(screen.getByRole('group', { name: /Delete everything/ }).querySelector('button'))
  expect(await screen.findByText(/Could not delete the online data/)).toBeTruthy()
  expect(loadConnection().code).toBe(CODE)
})

test('if another phone deleted the data, this one shows "Not connected"', async () => {
  startConnection(CODE)
  openPage('/caregiver')
  await seeStatus('Saved online')
  cloud.getFamily.mockResolvedValue({ ok: false, reason: WRONG_LINK })
  await act(() => sync())
  await seeStatus('Not connected')
})

test('"Reset demo data" is hidden while connected, with a note', () => {
  startConnection(CODE)
  openPage('/caregiver')
  expect(screen.queryByRole('button', { name: 'Reset demo data' })).toBe(null)
  expect(screen.getByText(/disconnect this phone first/)).toBeTruthy()
})

test('a sync that ends after disconnecting does not connect again', () => {
  updateConnection({ isOnline: true })
  expect(loadConnection()).toBe(null)
})
