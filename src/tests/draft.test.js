import { expect, test } from 'vitest'
import { getTranslator } from '../i18n/translate.js'
import { checkRelations, cleanDraft, getItems, getRows } from '../lib/draft.js'

const t = getTranslator('en')
const routine = (changes) => ({ kind: 'other', time: '08:00', part: '', task: 'Read', ...changes })
const person = (changes) => ({ name: 'Asha', relation: 'Daughter', note: '', ...changes })

test.each([null, undefined, 'text', 5, [], {}, { routines: 'x', family: 7 }, { routines: [null, 'x', 3], family: [null] }])(
  'a broken reply gives an empty draft (%j)',
  (reply) => expect(cleanDraft(reply)).toEqual({ routines: [], family: [] }),
)

test.each(['8:00', '24:00', '08:60', '8 am', '08:00:00', 800, null, undefined, {}])('a bad time becomes empty (%j)', (time) => {
  expect(cleanDraft({ routines: [routine({ time })] }).routines[0].time).toBe('')
})

test('keeps at most 10 routines and 10 people', () => {
  const draft = cleanDraft({ routines: Array(11).fill(routine()), family: Array(11).fill(person()) })
  expect(draft.routines).toHaveLength(10)
  expect(draft.family).toHaveLength(10)
})

test('drops unknown fields, wrong types, hidden characters and long text', () => {
  const draft = cleanDraft({
    extra: 1,
    routines: [routine({ id: 'routine-1', kind: 'pill', task: `Read\n\u0000\u202Ebook ${'a'.repeat(100)}` })],
    family: [person({ name: { a: 1 }, photo: 'https://example.com/x.png', note: 'b'.repeat(200) })],
  })
  expect(Object.keys(draft)).toEqual(['routines', 'family'])
  expect(Object.keys(draft.routines[0])).toEqual(['kind', 'time', 'part', 'task'])
  expect(draft.routines[0].kind).toBe('other')
  expect(draft.routines[0].task).toMatch(/^Read book a+$/)
  expect(draft.routines[0].task).toHaveLength(60)
  expect(Object.keys(draft.family[0])).toEqual(['name', 'relation', 'note'])
  expect(draft.family[0].name).toBe('')
  expect(draft.family[0].note).toHaveLength(120)
})

test.each([
  ['Take 1 tablet of Fakemed'], ['Fakemed 500mg'], ['BP ki dawa'], ['subah ki goli'], ['davaiyan lena'],
  ['दवा लें'], ['एक गोली खाएँ'], ['फेकमेड 500एमजी'], ['Insulin 10 units'],
])('the words for a medicine are thrown away (%s)', (task) => {
  const [row] = getRows({ routines: [routine({ task })] }, t)
  expect(row.values.title).toBe('Morning medicine')
  expect(row.icon).toBe('medicine')
})

test.each(['Dawat with family', 'Holi songs', 'Play golf', 'Drink water'])('other words stay (%s)', (task) => {
  expect(getRows({ routines: [routine({ task })] }, t)[0].values.title).toBe(task)
})

test('a medicine name is thrown away when the AI marks it as medicine', () => {
  const title = (changes, translate = t) =>
    getRows({ routines: [routine({ kind: 'medicine', task: 'Fakemed', ...changes })] }, translate)[0].values.title
  expect(title({ time: '14:00' })).toBe('Afternoon medicine')
  expect(title({ time: '18:00' })).toBe('Evening medicine')
  expect(title({ time: '22:00' })).toBe('Night medicine')
  expect(title({ time: '', part: 'morning' })).toBe('Morning medicine')
  expect(title({ time: '', part: '' })).toBe('Medicine')
  expect(title({}, getTranslator('hi'))).toBe('सुबह की दवा')
})

test('a family note with a medicine becomes empty', () => {
  expect(cleanDraft({ family: [person({ note: 'Gives him his tablet' })] }).family[0].note).toBe('')
})

test('missing details stay empty and no row starts ticked', () => {
  const rows = getRows({ routines: [routine({ time: '' })], family: [person({ relation: '' })] }, t)
  expect(rows.map((row) => row.values)).toEqual([
    { title: 'Read', time: '' },
    { name: 'Asha', relation: '', note: '' },
  ])
  expect(rows.some((row) => row.isTicked)).toBe(false)
})

test('makes items like the ones on the caregiver page', () => {
  const rows = getRows({ routines: [routine({ kind: 'walk', task: 'Walk' }), routine()], family: [person()] }, t)
  expect(getItems(rows, 'routines', 5)).toEqual([
    { id: 'routines-5-0', title: 'Walk', time: '08:00', icon: 'walk' },
    { id: 'routines-5-1', title: 'Read', time: '08:00', icon: 'clock' },
  ])
  expect(getItems(rows, 'family', 5)).toEqual([
    { id: 'family-5-0', name: 'Asha', relation: 'Daughter', note: '', photo: '' },
  ])
})

// What is left of a relation after the check.
const getRelation = (message, relation_words, relation = 'Daughter', relation_to = 'patient') =>
  checkRelations({ family: [{ name: 'Asha', relation, relation_to, relation_words, note: '' }] }, message).family[0].relation

test.each([
  ['Asha is his daughter.', 'his daughter'],
  ["Asha is Papa's daughter", "Papa's daughter"],
  ['Asha is the daughter of Papa', 'daughter of Papa'],
  ['Papa subah nashta karte hain. Asha unki beti hai.', 'unki beti'],
  ['Asha Papa ki beti hai', 'Papa ki beti'],
  ['Meri behen Asha unki beti hai', 'unki beti'],
  ['आशा उनकी बेटी हैं।', 'उनकी बेटी'],
  ['आशा पापा की बेटी हैं', 'पापा की बेटी'],
])('keeps a relation to the patient (%s)', (message, words) => {
  expect(getRelation(message, words)).toBe('Daughter')
})

test.each([
  ['Papa ko meri behen Asha chai deti hai', 'meri behen'],
  ['Papa ko meri behen Asha chai deti hai', 'behen'], // the AI left out "meri"
  ['Papa ko meri behen Asha chai deti hai', 'unki behen'], // not in the message
  ['Mera bhai Rohan aata hai', 'Mera bhai'],
  ['Hamari behen Asha', 'Hamari behen'],
  ['Humari behen Asha', 'Humari behen'],
  ['Asha is my sister', 'my sister'],
  ["Asha is my father's daughter", "my father's daughter"],
  ['मेरी बहन आशा', 'मेरी बहन'],
  ['मेरे भाई रोहन', 'मेरे भाई'],
  ['हमारी बहन आशा', 'हमारी बहन'],
  ['Asha, sister', 'sister'],
  ['Asha comes', ''],
  ['Asha comes', undefined],
])('leaves out a relation that is not clearly to the patient (%s: %s)', (message, words) => {
  expect(getRelation(message, words, 'Sister')).toBe('')
})

test.each(['writer', 'unknown', undefined])('leaves out a relation that the AI marks as "%s"', (relationTo) => {
  // A default value would hide undefined, so it is sent as null.
  expect(getRelation('Asha is his daughter', 'his daughter', 'Daughter', relationTo ?? null)).toBe('')
})
