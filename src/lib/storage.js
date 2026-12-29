// The only file that uses localStorage. Pages use loadData and saveData,
// so the storage can be replaced later without changing the pages.
import { demoData } from '../data/demoData.js'

const STORAGE_KEY = 'yaadsaathi-data'

export function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return { ...demoData, ...saved }
  } catch {
    // Storage is blocked or the saved text is damaged: use the demo data.
    return demoData
  }
}

// Saves only the parts that changed, for example saveData({ songs: newSongs }).
// Returns false if the browser could not save.
export function saveData(changes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loadData(), ...changes }))
    return true
  } catch {
    // Storage is blocked or full. The page still works until it is closed.
    return false
  }
}

// Forgets every change and goes back to the demo data. The language stays.
export function resetData() {
  return saveData({ ...demoData, language: loadData().language })
}

// "done" belongs to one day. On any other day nothing is done yet.
export function getDoneTimes(done, today) {
  return done.date === today ? done.times : {}
}
