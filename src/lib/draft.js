// Checks what the AI wrote. The AI can make mistakes, so nothing is trusted.
// Both api/easy-setup.js and the caregiver page use this file.
import { getWords, hasMedicineWord } from './words.js'

export const MAX_MESSAGE = 600
const MAX_ROWS = 10
const MAX_TEXT = 60
const MAX_NOTE = 120

// Each kind of routine, and the picture it gets.
const PICTURES = { food: 'food', medicine: 'medicine', walk: 'walk', other: 'clock' }
export const KINDS = Object.keys(PICTURES)
export const PARTS = ['morning', 'afternoon', 'evening', 'night']

// Medicine words in Hinglish, and doses like "500mg". words.js is not changed for
// this, because the question helper uses it too.
const MORE_MEDICINE_WORDS = /^(da[wv]a(a|i|ai|iy\p{L}*)?$|goli(y?aa?n?)?$|khurak|\d+(mg|mcg|iu|एमजी)$)/u

function isAboutMedicine(text) {
  const words = getWords(text)
  return hasMedicineWord(words) || words.some((word) => MORE_MEDICINE_WORDS.test(word))
}

// Only short, plain text on one line. Hidden characters are removed.
function cleanText(value, maxLength) {
  if (typeof value !== 'string') return ''
  const text = value.replace(/\p{Cc}/gu, ' ').replace(/[\u202A-\u202E\u2066-\u2069]/g, '')
  return text.replace(/\s+/g, ' ').trim().slice(0, maxLength).trim()
}

function cleanSafeText(value, maxLength) {
  const text = cleanText(value, maxLength)
  return isAboutMedicine(text) ? '' : text
}

function getObjects(list) {
  return Array.isArray(list) ? list.filter((item) => item instanceof Object) : []
}

function cleanRoutine({ kind, time, part, task }) {
  const isMedicine = kind === 'medicine' || isAboutMedicine(cleanText(task, 1000))
  return {
    kind: isMedicine ? 'medicine' : KINDS.includes(kind) ? kind : 'other',
    time: typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '',
    part: PARTS.includes(part) ? part : '',
    // The AI's words for a medicine are thrown away. getRows writes safe ones.
    task: isMedicine ? '' : cleanText(task, MAX_TEXT),
  }
}

function cleanPerson({ name, relation, note }) {
  return {
    name: cleanSafeText(name, MAX_TEXT),
    relation: cleanSafeText(relation, MAX_TEXT),
    note: cleanSafeText(note, MAX_NOTE),
  }
}

// Gives { routines, family } with only good values. Anything else is left out.
export function cleanDraft(reply) {
  return {
    routines: getObjects(reply?.routines)
      .map(cleanRoutine)
      .filter(({ kind, time, task }) => kind === 'medicine' || time || task)
      .slice(0, MAX_ROWS),
    family: getObjects(reply?.family)
      .map(cleanPerson)
      .filter(({ name, relation, note }) => name || relation || note)
      .slice(0, MAX_ROWS),
  }
}

// "my", "meri" and so on: the relation is to the writer, not to the patient.
const WRITER_WORDS = /^(my|mine|our|ours|mer[aie]|h[au]mar[aie]|(मे|हमा)र(ा|ी|े))$/
// "his", "unki", "Papa ki", "Papa's" and so on. ("Papa's" is read as "papa" and "s".)
const PATIENT_WORDS = /^(his|her|their|of|s|k[aie]|(un|us|in|is)k[aie]|(उन|उस|इन|इस)?(का|की|के))$/

// The AI must copy the words that give the relation. It is kept only if they are
// really in the message, point to the patient, and do not say "my". Otherwise it
// becomes empty, so the caregiver sees "Please check".
function isPatientRelation({ relation_to: relationTo, relation_words: relationWords }, message) {
  if (relationTo !== 'patient' || typeof relationWords !== 'string') return false
  const words = getWords(relationWords)
  return (
    ` ${getWords(message).join(' ')} `.includes(` ${words.join(' ')} `) &&
    words.some((word) => PATIENT_WORDS.test(word)) &&
    !words.some((word) => WRITER_WORDS.test(word))
  )
}

// Used on the server, because only the server has the message and the full reply.
export function checkRelations(reply, message) {
  const family = getObjects(reply?.family).map((person) =>
    isPatientRelation(person, message) ? person : { ...person, relation: '' })
  return { ...reply, family }
}

function getPart({ time, part }) {
  if (!time) return part
  const hour = Number(time.slice(0, 2))
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  return hour >= 17 && hour < 21 ? 'evening' : 'night'
}

// "Morning medicine", or only "Medicine" when the time is not known.
function getMedicineTitle(routine, t) {
  return t(`easyMedicine_${getPart(routine) || 'any'}`)
}

// The rows shown on the page. "values" are the boxes that can be edited.
export function getRows(draft, t) {
  const { routines, family } = cleanDraft(draft)
  return [
    ...routines.map((routine, index) => ({
      id: `routines-${index}`,
      list: 'routines',
      number: index + 1,
      isTicked: false,
      icon: PICTURES[routine.kind],
      values: {
        title: routine.kind === 'medicine' ? getMedicineTitle(routine, t) : routine.task,
        time: routine.time,
      },
    })),
    ...family.map((person, index) => ({
      id: `family-${index}`,
      list: 'family',
      number: index + 1,
      isTicked: false,
      values: person,
    })),
  ]
}

// Turns ticked rows into items like the ones ListEditor saves.
export function getItems(rows, list, now) {
  return rows
    .filter((row) => row.list === list)
    .map(({ values, icon }, index) => {
      const words = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]))
      return { id: `${list}-${now}-${index}`, ...words, ...(list === 'routines' ? { icon } : { photo: '' }) }
    })
}
