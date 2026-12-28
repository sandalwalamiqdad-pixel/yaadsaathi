// Answers simple questions using only the saved family data.
// There is no AI here. It looks for known words, and if any word in the
// question is unknown it says "I am not sure" instead of guessing.
import { formatTime, getClockTime, getDayKey, getLongDate, getWeekday, sortByTime } from './dates.js'
import { getDoneTimes } from './storage.js'

export const MEDICINE_ANSWER = 'Please ask your family or your doctor.'
export const NOT_SURE_ANSWER = 'I am not sure. Let us ask your family.'

const MEDICINE_WORDS =
  /^(medic|medec|tablet|capsule|syrup|injection|insulin|drug|prescription|painkiller|antibiotic|dawai|pills?$|dos(e|es|age)$|mg$)/

const CALL_WORDS = ['call', 'phone', 'ring', 'contact']
const DATE_WORDS = ['date', 'weekday', 'month', 'year']
const PLAN_WORDS = ['plan', 'plans', 'planned', 'routine', 'schedule']

// Small words that do not change what the question is about.
const SMALL_WORDS = [
  'a', 'about', 'am', 'an', 'are', 'can', 'do', 'for', 'have', 'i', 'in', 'is', 'it', 'me', 'my',
  'next', 'now', 'of', 'on', 'please', 's', 'should', 'tell', 'the', 'to', 'today', 'day', 'what',
  'whats', 'which', 'who', 'whos',
]
const KNOWN_WORDS = [...SMALL_WORDS, ...CALL_WORDS, ...DATE_WORDS, ...PLAN_WORDS]

// "Who is Asha?" becomes ['who', 'is', 'asha']. This also works for Hindi letters.
function getWords(text) {
  return text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []
}

// Returns { text, contact }. "contact" is set when a call button should be shown.
export function answerQuestion(question, data, now) {
  const words = getWords(question)
  const has = (...options) => options.some((word) => words.includes(word))
  const mainContact = data.contacts[0]
  const notSure = { text: NOT_SURE_ANSWER, contact: mainContact }

  // Medicine comes first, so no other answer can be given by mistake.
  if (words.some((word) => MEDICINE_WORDS.test(word))) return { text: MEDICINE_ANSWER }

  const people = findPeople(words, data.family)
  const peopleWords = people.flatMap((person) => getWords(`${person.name} ${person.relation}`))
  const isKnown = (word) => KNOWN_WORDS.includes(word) || peopleWords.includes(word)
  if (words.length === 0 || !words.every(isKnown)) return notSure

  if (has(...CALL_WORDS)) return answerCall(words, data.contacts, people) || notSure
  if (people.length > 0) {
    const isAboutPerson = has('who', 'whos', 'about') || words.every((word) => peopleWords.includes(word))
    return isAboutPerson ? { text: people.map(describePerson).join(' ') } : notSure
  }
  if (has('who', 'whos')) return notSure

  const isDateQuestion = has(...DATE_WORDS) || /(what|which) day/.test(words.join(' '))
  if (has(...PLAN_WORDS)) return { text: describeToday(data.routines) }
  if (isDateQuestion) return { text: describeDate(now) }
  if (has('next') || (has('do') && has('now'))) return { text: describeNext(data, now) }
  if (has('do') && has('today', 'day')) return { text: describeToday(data.routines) }
  if (has('today', 'day')) return { text: describeDate(now) }
  return notSure
}

// Finds people by first name ("Asha") or by relation ("my daughter").
function findPeople(words, people) {
  const byName = people.filter((person) => words.includes(getWords(person.name)[0]))
  if (byName.length > 0) return byName
  return people.filter((person) => {
    const relationWords = getWords(person.relation)
    return relationWords.length > 0 && relationWords.every((word) => words.includes(word))
  })
}

function describePerson({ name, relation, note }) {
  const sentence = `${name} is your ${relation.toLowerCase()}.`
  if (!note) return sentence
  return `${sentence} ${note}${/[.!?]$/.test(note) ? '' : '.'}`
}

// If the question names someone, only that person's number is offered.
function answerCall(words, contacts, people) {
  const named = findPeople(words, contacts)[0]
  const contact = named || (people.length === 0 ? contacts[0] : null)
  if (!contact) return null
  return { text: `You can call ${contact.name}, your ${contact.relation.toLowerCase()}.`, contact }
}

function describeDate(now) {
  return `Today is ${getWeekday(now)}, ${getLongDate(now)}.`
}

function describeRoutine(routine) {
  return `${routine.title} at ${formatTime(routine.time)}`
}

function describeToday(routines) {
  if (routines.length === 0) return 'Nothing is planned for today.'
  return `Today's plan: ${sortByTime(routines).map(describeRoutine).join(', ')}.`
}

function describeNext({ routines, done }, now) {
  const doneTimes = getDoneTimes(done, getDayKey(now))
  const next = sortByTime(routines).find(
    (routine) => routine.time >= getClockTime(now) && !doneTimes[routine.id],
  )
  return next ? `Next is ${describeRoutine(next)}.` : 'Nothing more is planned for today.'
}
