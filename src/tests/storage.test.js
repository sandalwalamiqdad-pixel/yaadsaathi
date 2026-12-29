import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { demoData } from '../data/demoData.js'
import { getDoneTimes, loadData, resetData, saveData } from '../lib/storage.js'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('starts with the demo data', () => {
  expect(loadData()).toEqual(demoData)
})

test('saves one part and keeps the rest', () => {
  expect(saveData({ personName: 'Demo Nana' })).toBe(true)
  expect(loadData()).toEqual({ ...demoData, personName: 'Demo Nana' })
})

test('an empty list stays empty', () => {
  saveData({ songs: [] })
  expect(loadData().songs).toEqual([])
})

test('reset brings the demo data back', () => {
  saveData({ personName: 'Demo Nana', family: [] })
  resetData()
  expect(loadData()).toEqual(demoData)
})

test('reset keeps the chosen language', () => {
  saveData({ language: 'hi', family: [] })
  resetData()
  expect(loadData()).toEqual({ ...demoData, language: 'hi' })
})

test('uses the demo data if the saved text is damaged', () => {
  localStorage.setItem('yaadsaathi-data', '{broken')
  expect(loadData()).toEqual(demoData)
})

test('says so when the browser cannot save', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage is full')
  })
  expect(saveData({ personName: 'Demo Nana' })).toBe(false)
})

test('done routines are cleared on a new day', () => {
  const done = { date: '2026-12-29', times: { 'routine-1': '09:05' } }
  expect(getDoneTimes(done, '2026-12-29')).toEqual({ 'routine-1': '09:05' })
  expect(getDoneTimes(done, '2026-12-30')).toEqual({})
})
