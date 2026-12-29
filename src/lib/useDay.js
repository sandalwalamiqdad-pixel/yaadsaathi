import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getDayKey, sortByTime } from './dates.js'
import { getDayState } from './routines.js'
import { getDoneTimes, saveDone } from './storage.js'
import { useNow } from './useNow.js'
import { useSavedData } from './useSavedData.js'

// Today's routines, with "done" and "undo". Used by Today and My Day.
export function useDay() {
  const { t } = useLanguage()
  const now = useNow()
  const [data, setData] = useSavedData()
  const shown = translateDemo(data, t)
  // This is empty again as soon as the day changes.
  const doneTimes = getDoneTimes(data.done, getDayKey(now))

  function changeDone(id, isDone) {
    setData({ ...data, done: saveDone(data.done, id, isDone, new Date()) })
  }

  return {
    now,
    routines: sortByTime(shown.routines),
    doneTimes,
    ...getDayState(shown, now), // kind, routine and lateMedicines
    markDone: (id) => changeDone(id, true),
    undo: (id) => changeDone(id, false),
  }
}
