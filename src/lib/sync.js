// Keeps connected phones the same: first send what is waiting, then read what
// is new. Without a connection it does nothing.
import { cloud, NOT_SET_UP, UNAVAILABLE, WRONG_LINK } from './cloud.js'
import { getClockTime, getDayKey } from './dates.js'
import {
  getSharedData, loadConnection, saveOnlineData, stopConnection, updateConnection,
} from './storage.js'

let running = null
let isAskedAgain = false

// Only one sync runs at a time. If it is asked for again meanwhile, it runs once more.
export function sync() {
  if (running) {
    isAskedAgain = true
  } else {
    running = syncUntilDone().finally(() => {
      running = null
    })
  }
  return running
}

async function syncUntilDone() {
  do {
    isAskedAgain = false
    await syncOnce()
  } while (isAskedAgain)
}

async function syncOnce() {
  const start = loadConnection()
  // Refused data waits until the caregiver changes something again.
  if (!start || start.family?.isRefused) return

  // Caregiver changes go first, so a new routine exists before it is marked as done.
  if (start.family && !(await sendFamily(start))) return
  for (const item of start.done) {
    if (!(await sendDone(start.code, item))) return
  }
  await readFamily(start)
}

// The two "send" functions return true if the sync can go on.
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
  const day = getDayKey(new Date())
  const result = await cloud.getFamily(code, day)
  if (mustStop(result, code) || !result.ok) return

  // Never replace something that was changed on this phone meanwhile.
  const now = loadConnection()
  if (now?.code !== code || now.changeCount !== changeCount) return

  const { data, done } = result.value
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
