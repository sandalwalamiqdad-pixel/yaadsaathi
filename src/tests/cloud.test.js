import { afterEach, expect, test, vi } from 'vitest'
import { cloud, connect, createCloud, NOT_SET_UP, UNAVAILABLE, WRONG_LINK } from '../lib/cloud.js'

const CODE = 'fake-secret-code'
const DAY = '2026-12-29'

// A pretend Supabase that always gives the same answer.
function getFakeCloud(answer) {
  const client = { rpc: vi.fn(async () => answer) }
  return { client, fakeCloud: createCloud(client) }
}

const callEach = (someCloud) => [
  someCloud.createFamily({}),
  someCloud.getFamily(CODE, DAY),
  someCloud.saveFamily(CODE, {}),
  someCloud.setDone(CODE, { routineId: 'routine-1', day: DAY, isDone: true }),
  someCloud.deleteFamily(CODE),
]

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})

test('calls the five functions with the names used in schema.sql', async () => {
  const { client, fakeCloud } = getFakeCloud({ data: null, error: null })
  const data = { personName: 'Demo Grandpa' }
  const doneAt = '2026-12-29T02:30:00.000Z'

  await fakeCloud.createFamily(data)
  await fakeCloud.getFamily(CODE, DAY)
  await fakeCloud.saveFamily(CODE, data)
  await fakeCloud.setDone(CODE, { routineId: 'routine-1', day: DAY, isDone: true, doneAt })
  await fakeCloud.setDone(CODE, { routineId: 'routine-1', day: DAY, isDone: false })
  await fakeCloud.deleteFamily(CODE)

  const done = { p_code: CODE, p_routine_id: 'routine-1', p_day: DAY }
  expect(client.rpc.mock.calls).toEqual([
    ['create_family', { p_data: data }],
    ['get_family', { p_code: CODE, p_day: DAY }],
    ['save_family', { p_code: CODE, p_data: data }],
    ['set_done', { ...done, p_done: true, p_done_at: doneAt }],
    ['set_done', { ...done, p_done: false, p_done_at: null }],
    ['delete_family', { p_code: CODE }],
  ])
})

test('gives back what the database answered', async () => {
  const family = { data: { personName: 'Demo Grandpa' }, done: {} }
  const { fakeCloud } = getFakeCloud({ data: family, error: null })
  expect(await fakeCloud.getFamily(CODE, DAY)).toEqual({ ok: true, value: family })
})

test('a wrong or deleted link gives no data', async () => {
  const { fakeCloud } = getFakeCloud({ data: null, error: { message: 'family_not_found' } })
  expect(await fakeCloud.getFamily(CODE, DAY)).toEqual({ ok: false, reason: WRONG_LINK })
})

test.each(['routine_not_found', 'invalid_day', 'data_too_large', 'invalid_data'])(
  'passes on the database answer "%s"',
  async (message) => {
    const { fakeCloud } = getFakeCloud({ data: null, error: { message } })
    expect(await fakeCloud.saveFamily(CODE, {})).toEqual({ ok: false, reason: message })
  },
)

test('any other error means the service is not available', async () => {
  const { fakeCloud } = getFakeCloud({ data: null, error: { message: 'TypeError: Failed to fetch' } })
  for (const result of await Promise.all(callEach(fakeCloud))) {
    expect(result).toEqual({ ok: false, reason: UNAVAILABLE })
  }
})

test('never throws and never writes the secret code to the console', async () => {
  const spies = ['log', 'info', 'warn', 'error'].map((name) => vi.spyOn(console, name))
  const client = { rpc: vi.fn(async () => { throw new Error(`broken ${CODE}`) }) }
  const result = await createCloud(client).getFamily(CODE, DAY)
  expect(result).toEqual({ ok: false, reason: UNAVAILABLE })
  for (const spy of spies) expect(spy).not.toHaveBeenCalled()
})

test('without keys every call says "not set up"', async () => {
  expect(connect('', '')).toBe(null)
  expect(connect('not a web address', 'key')).toBe(null)
  // The tests have empty keys, so this is the real "cloud" without a client.
  for (const result of await Promise.all(callEach(cloud))) {
    expect(result).toEqual({ ok: false, reason: NOT_SET_UP })
  }
})

test('the real Supabase client works offline and does not use localStorage', async () => {
  const fetch = vi.fn(async () => { throw new TypeError('Failed to fetch') })
  vi.stubGlobal('fetch', fetch)
  const realCloud = createCloud(connect('https://example.supabase.co', 'fake-key'))
  expect(await realCloud.getFamily(CODE, DAY)).toEqual({ ok: false, reason: UNAVAILABLE })
  expect(fetch).toHaveBeenCalled()
  // The code is sent in the body, never in the web address.
  expect(String(fetch.mock.calls[0][0])).not.toContain(CODE)
  expect(localStorage.length).toBe(0)
})
