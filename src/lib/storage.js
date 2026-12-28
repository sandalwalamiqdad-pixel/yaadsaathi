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
export function saveData(changes) {
  const data = { ...loadData(), ...changes }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage is blocked or full. The page still works until it is closed.
  }
  return data
}

// "done" belongs to one day. On any other day nothing is done yet.
export function getDoneTimes(done, today) {
  return done.date === today ? done.times : {}
}
