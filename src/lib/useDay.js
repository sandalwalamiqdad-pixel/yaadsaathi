import { useState } from 'react'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getClockTime, getDayKey, sortByTime } from './dates.js'
import { getDayState } from './routines.js'
import { getDoneTimes, loadData, saveData } from './storage.js'
import { useNow } from './useNow.js'

// Today's routines, with "done" and "undo". Used by Today and My Day.
export function useDay() {
  const { t } = useLanguage()
  const now = useNow()
  const [data, setData] = useState(loadData)
  const shown = translateDemo(data, t)
  // This is empty again as soon as the day changes.
  const doneTimes = getDoneTimes(data.done, getDayKey(now))

  function saveDone(done) {
    setData({ ...data, done })
    saveData({ done })
  }

  function markDone(id) {
    const clickedAt = new Date()
    const date = getDayKey(clickedAt)
    saveDone({ date, times: { ...getDoneTimes(data.done, date), [id]: getClockTime(clickedAt) } })
  }

  function undo(id) {
    const times = { ...doneTimes }
    delete times[id]
    saveDone({ date: getDayKey(now), times })
  }

  return {
    now,
    routines: sortByTime(shown.routines),
    doneTimes,
    ...getDayState(shown, now), // kind, routine and lateMedicines
    markDone,
    undo,
  }
}
