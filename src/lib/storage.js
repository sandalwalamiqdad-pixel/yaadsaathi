// The only file that uses localStorage. Pages use loadData and saveData,
// so they do not need to know if this phone is connected to another one.
import { demoData } from '../data/demoData.js'
import { getClockTime, getDayKey } from './dates.js'

const STORAGE_KEY = 'yaadsaathi-data'
const CONNECTION_KEY = 'yaadsaathi-connection'

// The parts a caregiver can change. They are shared with connected phones.
const SHARED_PARTS = ['personName', 'routines', 'family', 'songs', 'contacts']

// Browser events. sync.js sends when something is waiting, and open pages load
// their data again when new data came from another phone.
export const WAITING_EVENT = 'yaadsaathi-waiting'
export const NEW_DATA_EVENT = 'yaadsaathi-new-data'
// The connection started, ended or changed, so the caregiver page shows the new status.
export const CONNECTION_EVENT = 'yaadsaathi-connection-changed'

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
  const isSaved = write(STORAGE_KEY, { ...loadData(), ...changes })
  // The language belongs to this phone only, so it is never sent by itself.
  if (isSaved && SHARED_PARTS.some((part) => part in changes)) {
    addToWaitingList((change) => ({ family: { change, isRefused: false } }))
  }
  return isSaved
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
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

// "I did this" (isDone: true) or "Undo" for one routine. Returns the new "done".
export function saveDone(done, routineId, isDone, clickedAt) {
  const day = getDayKey(clickedAt)
  const times = { ...getDoneTimes(done, day) }
  if (isDone) times[routineId] = getClockTime(clickedAt)
  else delete times[routineId]

  const newDone = { date: day, times }
  saveData({ done: newDone })
  waitToSendDone({ routineId, day, isDone, doneAt: clickedAt.toISOString() })
  return newDone
}

// ----- Connected phones -----
// The connection is null, or:
// code         the family's secret code
// changeCount  goes up with every change on this phone
// family       null, or { change, isRefused } when caregiver changes wait to be sent
// done         "I did this" and "Undo" taps that wait to be sent
// isOnline     true if the last sync worked

export function loadConnection() {
  try {
    return JSON.parse(localStorage.getItem(CONNECTION_KEY))
  } catch {
    return null
  }
}

export function startConnection(code) {
  return writeConnection({ code, changeCount: 0, family: null, done: [], isOnline: true })
}

// Forgets the code and the waiting list. The family's data stays on this phone.
export function stopConnection() {
  try {
    localStorage.removeItem(CONNECTION_KEY)
    window.dispatchEvent(new Event(CONNECTION_EVENT))
  } catch {
    // Storage is blocked, so there was no connection.
  }
}

// Does nothing if the phone was disconnected meanwhile.
export function updateConnection(changes) {
  const connection = loadConnection()
  if (connection) writeConnection({ ...connection, ...changes })
}

function writeConnection(connection) {
  const isSaved = write(CONNECTION_KEY, connection)
  if (isSaved) window.dispatchEvent(new Event(CONNECTION_EVENT))
  return isSaved
}

// "getChanges" receives the number of this change and the connection.
function addToWaitingList(getChanges) {
  const connection = loadConnection()
  if (!connection) return
  const changeCount = connection.changeCount + 1
  updateConnection({ changeCount, ...getChanges(changeCount, connection) })
  window.dispatchEvent(new Event(WAITING_EVENT))
}

function waitToSendDone(tap) {
  addToWaitingList((change, connection) => ({
    done: [
      // Only the newest action for each routine and day is kept.
      ...connection.done.filter(({ routineId, day }) => routineId !== tap.routineId || day !== tap.day),
      { change, ...tap },
    ],
  }))
}

// Used once, just after connecting. It sends what is already done today, and
// anything that was changed while the phone was connecting.
export function waitToSendAll() {
  const { done } = loadData()
  const day = getDayKey(new Date())
  saveData(getSharedData())
  for (const [routineId, time] of Object.entries(getDoneTimes(done, day))) {
    waitToSendDone({ routineId, day, isDone: true, doneAt: new Date(`${day}T${time}`).toISOString() })
  }
}

// What is sent online. "done" is sent separately, one tap at a time.
export function getSharedData() {
  const data = loadData()
  return Object.fromEntries([...SHARED_PARTS, 'language'].map((part) => [part, data[part]]))
}

// Saves what came from another phone. It is not sent back.
export function saveOnlineData(onlineData, done) {
  const oldData = loadData()
  const newData = { ...oldData, ...getGoodParts(onlineData), done }
  if (JSON.stringify(newData) === JSON.stringify(oldData)) return
  if (write(STORAGE_KEY, newData)) window.dispatchEvent(new Event(NEW_DATA_EVENT))
}

// True if opening a private link would replace something a family typed here.
export function hasOtherData(onlineData) {
  if (loadConnection()) return true
  const here = getSharedData()
  const isSame = (data) => SHARED_PARTS.every((part) => sortedText(here[part]) === sortedText(data?.[part]))
  return !isSame(demoData) && !isSame(onlineData)
}

// The database may change the order inside each item, so sort it before comparing.
function sortedText(value) {
  return JSON.stringify(value, (key, part) =>
    part instanceof Object && !Array.isArray(part) ? Object.fromEntries(Object.entries(part).sort()) : part)
}

// The words each item must have. Broken parts are left out, so that they can
// never stop a page from opening.
const NEEDED_WORDS = {
  routines: ['id', 'time', 'title'],
  family: ['id', 'name', 'relation'],
  songs: ['id', 'title'],
  contacts: ['id', 'name', 'relation', 'phone'],
}

const isText = (value) => typeof value === 'string'

function getGoodParts(onlineData) {
  const good = {}
  if (isText(onlineData?.personName)) good.personName = onlineData.personName
  for (const [part, words] of Object.entries(NEEDED_WORDS)) {
    if (Array.isArray(onlineData?.[part])) {
      good[part] = onlineData[part].filter(
        (item) => item instanceof Object && words.every((word) => word in item) && Object.values(item).every(isText),
      )
    }
  }
  return good
}
