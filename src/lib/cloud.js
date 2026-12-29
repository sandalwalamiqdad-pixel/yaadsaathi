// The only file that talks to Supabase. Only storage.js should use it.
// It can call five database functions. See supabase/schema.sql.
//
// Every call gives { ok: true, value } or { ok: false, reason }, and never
// throws. The family's secret code is never written to the console.
import { createClient } from '@supabase/supabase-js'

// Why a call did not work
export const NOT_SET_UP = 'not_set_up' // there are no keys in .env.local
export const UNAVAILABLE = 'unavailable' // no internet, or the service is paused
export const WRONG_LINK = 'family_not_found' // the code is wrong, or the data was deleted

// Answers written in schema.sql. Trying again would give the same answer.
const DATABASE_ANSWERS = [WRONG_LINK, 'routine_not_found', 'invalid_day', 'data_too_large', 'invalid_data']

const WAIT_MILLISECONDS = 10_000

// Returns null if the keys are missing or damaged.
export function connect(url, key) {
  if (!url || !key) return null
  try {
    return createClient(url, key, {
      // There is no login. This also stops Supabase from using localStorage
      // and from reading the part after # in our links.
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      db: { timeout: WAIT_MILLISECONDS },
    })
  } catch {
    return null
  }
}

// Tests give a pretend client here, so they never use the internet.
export function createCloud(client) {
  async function call(name, values) {
    if (!client) return { ok: false, reason: NOT_SET_UP }
    try {
      const { data, error } = await client.rpc(name, values)
      if (!error) return { ok: true, value: data }
      const isKnown = DATABASE_ANSWERS.includes(error.message)
      return { ok: false, reason: isKnown ? error.message : UNAVAILABLE }
    } catch {
      return { ok: false, reason: UNAVAILABLE }
    }
  }

  return {
    // The value is the new secret code. It is given only once.
    createFamily: (data) => call('create_family', { p_data: data }),

    // The value is { data, updated_at, done }. "day" looks like "2026-12-29".
    getFamily: (code, day) => call('get_family', { p_code: code, p_day: day }),

    saveFamily: (code, data) => call('save_family', { p_code: code, p_data: data }),

    // "doneAt" is the date and time of the tap. Undo does not need it.
    setDone: (code, { routineId, day, isDone, doneAt = null }) =>
      call('set_done', {
        p_code: code,
        p_routine_id: routineId,
        p_day: day,
        p_done: isDone,
        p_done_at: doneAt,
      }),

    deleteFamily: (code) => call('delete_family', { p_code: code }),
  }
}

export const cloud = createCloud(
  connect(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY),
)
