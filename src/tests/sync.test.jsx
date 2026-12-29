import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { demoData } from '../data/demoData.js'
import { cloud, UNAVAILABLE, WRONG_LINK } from '../lib/cloud.js'
import { getClockTime, getDayKey } from '../lib/dates.js'
import {
  getSharedData, loadConnection, loadData, saveData, saveDone, saveOnlineData, startConnection,
  WAITING_EVENT,
} from '../lib/storage.js'
import { sync } from '../lib/sync.js'

const CODE = 'fake-secret-code'
const noAnswer = { ok: false, reason: UNAVAILABLE }
const today = () => getDayKey(new Date())
const walk = { id: 'routine-9', time: '18:00', title: 'Evening walk', icon: 'walk' }

// A pretend database with the same rules as schema.sql.
let online
let hasInternet

function answer(code, getValue) {
  if (!hasInternet) return noAnswer
  if (code !== CODE || !online) return { ok: false, reason: WRONG_LINK }
  return getValue()
}

function openPage(path) {
  cleanup()
  window.history.pushState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = vi.fn()
  hasInternet = true
  online = { data: getSharedData(), done: {} }

  vi.spyOn(cloud, 'getFamily').mockImplementation(async (code) =>
    answer(code, () => ({ ok: true, value: structuredClone(online) })))
  vi.spyOn(cloud, 'saveFamily').mockImplementation(async (code, data) =>
    answer(code, () => {
      online.data = structuredClone(data)
      return { ok: true }
    }))
  vi.spyOn(cloud, 'setDone').mockImplementation(async (code, { routineId, isDone, doneAt }) =>
    answer(code, () => {
      if (!online.data.routines.some(({ id }) => id === routineId)) return { ok: false, reason: 'routine_not_found' }
      if (isDone) online.done[routineId] = doneAt
      else delete online.done[routineId]
      return { ok: true }
    }))
  startConnection(CODE)
})

afterEach(async () => {
  cleanup()
  await sync()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('sending', () => {
  test('without a connection nothing is sent and nothing is kept', async () => {
    localStorage.clear()
    saveData({ routines: [walk] })
    saveDone(demoData.done, 'routine-9', true, new Date())
    await sync()
    expect(cloud.getFamily).not.toHaveBeenCalled()
    expect(cloud.saveFamily).not.toHaveBeenCalled()
    expect(cloud.setDone).not.toHaveBeenCalled()
    expect(loadConnection()).toBe(null)
  })

  test('offline taps are kept and sent later, with the time of the tap', async () => {
    hasInternet = false
    const clickedAt = new Date()
    saveDone(loadData().done, 'routine-1', true, clickedAt)
    await sync()
    expect(loadData().done.times).toEqual({ 'routine-1': getClockTime(clickedAt) })
    expect(loadConnection().done).toHaveLength(1)

    hasInternet = true
    await sync()
    expect(online.done).toEqual({ 'routine-1': clickedAt.toISOString() })
    expect(loadConnection().done).toEqual([])
    expect(loadData().done.times).toEqual({ 'routine-1': getClockTime(clickedAt) })
  })

  test('only the newest action for each routine is kept', async () => {
    hasInternet = false
    const done = saveDone(loadData().done, 'routine-1', true, new Date())
    saveDone(done, 'routine-1', false, new Date())
    expect(loadConnection().done).toMatchObject([{ routineId: 'routine-1', isDone: false }])

    online.done = { 'routine-1': new Date().toISOString() }
    hasInternet = true
    await sync()
    expect(online.done).toEqual({})
    expect(loadData().done.times).toEqual({})
  })

  test('a new routine is sent before it is marked as done', async () => {
    hasInternet = false
    saveData({ routines: [walk] })
    saveDone(loadData().done, walk.id, true, new Date())
    hasInternet = true
    await sync()
    expect(online.data.routines).toEqual([walk])
    expect(Object.keys(online.done)).toEqual([walk.id])
    expect(loadConnection()).toMatchObject({ family: null, done: [] })
  })

  test('a routine that was deleted on another phone leaves the waiting list', async () => {
    saveDone(loadData().done, 'not-there', true, new Date())
    await sync()
    expect(loadConnection().done).toEqual([])
  })

  test('changing the language sends nothing', async () => {
    saveData({ language: 'hi' })
    expect(loadConnection().family).toBe(null)
    await sync()
    expect(cloud.saveFamily).not.toHaveBeenCalled()
    expect(loadData().language).toBe('hi')
  })

  test('refused data stays on the phone and is not sent again until the next change', async () => {
    cloud.saveFamily.mockResolvedValueOnce({ ok: false, reason: 'data_too_large' })
    saveData({ routines: [walk] })
    await sync()
    await sync()
    expect(cloud.saveFamily).toHaveBeenCalledTimes(1)
    expect(loadData().routines).toEqual([walk])

    saveData({ songs: [] })
    await sync()
    expect(online.data).toMatchObject({ routines: [walk], songs: [] })
  })
})

describe('reading', () => {
  test('gets changes from another phone, but keeps the language of this one', async () => {
    const doneAt = new Date()
    online.data = { ...online.data, language: 'hi', personName: 'Demo Nana', routines: [walk] }
    online.done = { [walk.id]: doneAt.toISOString() }
    await sync()
    expect(loadData()).toMatchObject({
      language: 'en',
      personName: 'Demo Nana',
      routines: [walk],
      done: { date: today(), times: { [walk.id]: getClockTime(doneAt) } },
    })
    expect(loadConnection().family).toBe(null) // it is not sent back
  })

  test('unsent changes are never replaced by older online data', async () => {
    saveData({ personName: 'Demo Nana' })
    cloud.saveFamily.mockResolvedValue(noAnswer)
    await sync()
    expect(loadData().personName).toBe('Demo Nana')
    expect(loadConnection().family).not.toBe(null)
  })

  test('a tap while reading is not lost', async () => {
    cloud.getFamily.mockImplementationOnce(async () => {
      const oldAnswer = structuredClone(online)
      saveDone(loadData().done, 'routine-1', true, new Date())
      return { ok: true, value: oldAnswer }
    })
    await sync()
    expect(Object.keys(loadData().done.times)).toEqual(['routine-1'])
    // No page is open to hear about the tap, so sync by hand.
    await sync()
    expect(Object.keys(loadData().done.times)).toEqual(['routine-1'])
    expect(Object.keys(online.done)).toEqual(['routine-1'])
  })

  test('a tap at any moment of a sync is sent', async () => {
    window.addEventListener(WAITING_EVENT, sync)
    for (let steps = 0; steps < 25; steps++) {
      online.done = {}
      sync()
      for (let step = 0; step < steps; step++) await null
      saveDone(demoData.done, 'routine-1', true, new Date())
      await new Promise((resolve) => setTimeout(resolve))
      expect(Object.keys(online.done), `after ${steps} steps`).toEqual(['routine-1'])
    }
    window.removeEventListener(WAITING_EVENT, sync)
  })

  test('if the family was deleted online, the data stays and the connection ends', async () => {
    saveData({ personName: 'Demo Nana' })
    online = null
    await sync()
    expect(loadConnection()).toBe(null)
    expect(loadData().personName).toBe('Demo Nana')
  })

  test('broken online data is left out', () => {
    const songs = loadData().songs
    const note = { id: 'a', name: 'Asha', relation: 'Daughter', note: {} }
    saveOnlineData({ personName: 5, routines: [walk, { id: 'b' }, null], family: [note], songs: 'no' }, demoData.done)
    expect(loadData()).toMatchObject({ personName: 'Demo Grandpa', routines: [walk], family: [], songs })
    saveOnlineData(null, demoData.done)
    expect(loadData().routines).toEqual([walk])
  })
})

describe('on the pages', () => {
  test('"I did this" and "Undo" are sent straight away', async () => {
    openPage('/day')
    fireEvent.click(screen.getByRole('button', { name: 'I did this: Breakfast' }))
    await waitFor(() => expect(Object.keys(online.done)).toEqual(['routine-1']))
    fireEvent.click(await screen.findByRole('button', { name: 'Undo: Breakfast' }))
    await waitFor(() => expect(online.done).toEqual({}))
  })

  test('a tap without internet is sent when the internet is back', async () => {
    hasInternet = false
    openPage('/day')
    fireEvent.click(screen.getByRole('button', { name: 'I did this: Breakfast' }))
    expect(screen.getByRole('button', { name: 'Undo: Breakfast' })).toBeTruthy()
    await act(() => sync())
    expect(online.done).toEqual({})

    hasInternet = true
    fireEvent(window, new Event('online'))
    await waitFor(() => expect(Object.keys(online.done)).toEqual(['routine-1']))
  })

  test('the caregiver page shows a tap from another phone within 30 seconds', async () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 29, 10, 0) })
    openPage('/caregiver')
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(screen.getByRole('heading', { name: 'Done 0 of 3 today' })).toBeTruthy()

    online.done = { 'routine-1': new Date(2026, 11, 29, 8, 5).toISOString() }
    await act(() => vi.advanceTimersByTimeAsync(30_000))
    expect(screen.getByRole('heading', { name: 'Done 1 of 3 today' })).toBeTruthy()
  })

  test('an open patient page shows caregiver changes when it is seen again', async () => {
    openPage('/day')
    await act(() => sync())
    online.data = { ...online.data, routines: [walk] }
    fireEvent(document, new Event('visibilitychange'))
    expect(await screen.findByRole('button', { name: 'I did this: Evening walk' })).toBeTruthy()
    await waitFor(() => expect(screen.queryByText('Breakfast')).toBe(null))
  })

  test('the name form shows a name that was changed on another phone', async () => {
    openPage('/caregiver')
    online.data = { ...online.data, personName: 'Demo Nana' }
    await act(() => sync())
    await waitFor(() => expect(screen.getByDisplayValue('Demo Nana')).toBeTruthy())
  })
})
