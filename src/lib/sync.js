// Keeps connected phones the same: first send what is waiting, then read what
// is new. Without a connection it does nothing.
import { cloud, NOT_SET_UP, UNAVAILABLE, WRONG_LINK } from './cloud.js'
import { getClockTime, getDayKey } from './dates.js'
import {
  getSharedData, loadConnection, saveOnlineData, startConnection, stopConnection, updateConnection,
  waitToSendAll,
} from './storage.js'

export const NOT_SAVED = 'not_saved' // this browser cannot remember the code

// Puts this family online for the first time. Call it only after the caregiver
// agreed. Gives { ok: true } or { ok: false, reason }.
export async function connectPhones() {
  const result = await cloud.createFamily(getSharedData())
  if (!result.ok) return result

  const code = result.value
  if (!startConnection(code)) {
    // Without the code nobody could ever open or delete the online data.
    await cloud.deleteFamily(code)
    return { ok: false, reason: NOT_SAVED }
  }
  waitToSendAll()
  return { ok: true }
}

// Deletes everything online. The data on this phone stays.
export async function deleteOnlineData() {
  const { code } = loadConnection()
  const result = await cloud.deleteFamily(code)
  // "Wrong link" means that it was already deleted, for example by another phone.
  const isDeleted = result.ok || result.reason === WRONG_LINK
  if (isDeleted && loadConnection()?.code === code) stopConnection()
  return isDeleted
}

// Reads the family behind a private link. Nothing changes on this phone yet.
export async function openLink(code) {
  const day = getDayKey(new Date())
  return { ...(await cloud.getFamily(code, day)), day }
}

// Connects this phone to a family from openLink. Returns false if this browser
// cannot remember the code.
export function joinFamily(code, family) {
  if (!startConnection(code)) return false
  saveFamily(family)
  return true
}

let running = null
let isAskedAgain = false

// Only one sync runs at a time. If it is asked for again meanwhile, it runs once more.
export function sync() {
  if (running) {
    isAskedAgain = true
  } else {
    running = syncUntilDone()
  }
  return running
}

async function syncUntilDone() {
  try {
    do {
      isAskedAgain = false
      const start = loadConnection()
      const isOnline = await syncOnce(start)
      const now = loadConnection()
      if (now && now.code === start?.code && now.isOnline !== isOnline) updateConnection({ isOnline })
    } while (isAskedAgain)
  } finally {
    // This must be in the same step as the last check of "isAskedAgain".
    // Otherwise a change that comes in between would not be sent.
    running = null
  }
}

// Returns true if it worked.
async function syncOnce(start) {
  // Refused data waits until the caregiver changes something again.
  if (!start || start.family?.isRefused) return false

  // Caregiver changes go first, so a new routine exists before it is marked as done.
  if (start.family && !(await sendFamily(start))) return false
  for (const item of start.done) {
    if (!(await sendDone(start.code, item))) return false
  }
  return readFamily(start)
}

// These three functions return true if the sync can go on.
async function sendFamily({ code, family }) {
  const result = await cloud.saveFamily(code, getSharedData())
  if (mustStop(result, code)) return false

  // If there was a newer change meanwhile, it stays in the waiting list.
  const now = loadConnection()
  if (now?.code === code && now.family?.change === family.change) {
    updateConnection({ family: result.ok ? null : { ...family, isRefused: true } })
  }
  return result.ok
}

async function sendDone(code, item) {
  const result = await cloud.setDone(code, item)
  if (mustStop(result, code)) return false

  // It was saved, or the routine or day is not there any more. Both are finished.
  const now = loadConnection()
  if (now?.code === code) {
    updateConnection({ done: now.done.filter(({ change }) => change !== item.change) })
  }
  return true
}

async function readFamily({ code, changeCount }) {
  const family = await openLink(code)
  if (mustStop(family, code) || !family.ok) return false

  // Never replace something that was changed on this phone meanwhile.
  const now = loadConnection()
  if (now?.code !== code || now.changeCount !== changeCount) return true
  saveFamily(family)
  return true
}

// Online, "done" has full times. On the phone it is { date, times: { id: "HH:MM" } }.
function saveFamily({ value: { data, done }, day }) {
  const times = Object.fromEntries(
    Object.entries(done).map(([id, doneAt]) => [id, getClockTime(new Date(doneAt))]),
  )
  saveOnlineData(data, { date: day, times })
}

// Without internet everything stays in the waiting list for the next time.
// If the family was deleted online, this phone goes on by itself.
function mustStop({ reason }, code) {
  if (reason === WRONG_LINK && loadConnection()?.code === code) stopConnection()
  return [UNAVAILABLE, NOT_SET_UP, WRONG_LINK].includes(reason)
}
