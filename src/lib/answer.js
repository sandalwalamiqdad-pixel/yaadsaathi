// Answers simple questions using only the saved family data.
// There is no AI here. It looks for known words, and if any word in the
// question is unknown it says "I am not sure" instead of guessing.
import { formatTime, getLongDate, getWeekday, sortByTime } from './dates.js'
import { getDayState } from './routines.js'
import { getWords, hasMedicineWord, simplify } from './words.js'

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

// Hindi question words and the English word that does the same job, so both
// languages follow the same rules below.
const HINDI_WORDS = {
  आज: 'today', दिन: 'day', अब: 'now', अभी: 'now', आगे: 'next', अगला: 'next',
  क्या: 'what', कौन: 'who', किसे: 'who', किसको: 'who',
  करना: 'do', करूं: 'do', चाहिए: 'should',
  है: 'is', हैं: 'is', मैं: 'i', मुझे: 'me', मेरा: 'my', मेरी: 'my', मेरे: 'my',
  का: 'of', के: 'of', की: 'of', को: 'to', में: 'in', बारे: 'about',
  बताइए: 'tell', बताएं: 'tell', कृपया: 'please',
  फोन: 'phone', कॉल: 'call', तारीख: 'date', कार्यक्रम: 'plan',
}

// "आज कौन सा दिन है" becomes ['today', 'which', 'day', 'is'].
// Words that are not in the list stay as they are.
function getQuestionWords(text) {
  const words = simplify(text).replace(/कौन[\s-]*(सा|सी)(?=\s|$)/g, 'which')
  return getWords(words).map((word) => (Object.hasOwn(HINDI_WORDS, word) ? HINDI_WORDS[word] : word))
}

// Returns { text, contact }. "contact" is set when a call button should be shown.
// "t" gives the text in the chosen language.
export function answerQuestion(question, data, now, t) {
  const words = getQuestionWords(question)
  const has = (...options) => options.some((word) => words.includes(word))
  const mainContact = data.contacts[0]
  const notSure = { text: t('answerNotSure'), contact: mainContact }

  // Medicine comes first, so no other answer can be given by mistake.
  if (hasMedicineWord(words)) {
    return { text: t('answerMedicine') }
  }

  const people = findPeople(words, data.family)
  const peopleWords = people.flatMap((person) => getQuestionWords(`${person.name} ${person.relation}`))
  const isKnown = (word) => KNOWN_WORDS.includes(word) || peopleWords.includes(word)
  if (words.length === 0 || !words.every(isKnown)) return notSure

  if (has(...CALL_WORDS)) return answerCall(words, data.contacts, people, t) || notSure
  if (people.length > 0) {
    const isAboutPerson = has('who', 'whos', 'about') || words.every((word) => peopleWords.includes(word))
    return isAboutPerson ? { text: people.map((person) => describePerson(person, t)).join(' ') } : notSure
  }
  if (has('who', 'whos')) return notSure

  const isDateQuestion = has(...DATE_WORDS) || /(what|which) day/.test(words.join(' '))
  if (has(...PLAN_WORDS)) return { text: describeToday(data, now, t) }
  if (isDateQuestion) return { text: describeDate(now, t) }
  if (has('next') || (has('do') && has('now'))) return { text: describeNext(data, now, t) }
  if (has('do') && has('today', 'day')) return { text: describeToday(data, now, t) }
  if (has('today', 'day')) return { text: describeDate(now, t) }
  return notSure
}

// Finds people by first name ("Asha") or by relation ("my daughter").
function findPeople(words, people) {
  const byName = people.filter((person) => words.includes(getQuestionWords(person.name)[0]))
  if (byName.length > 0) return byName
  return people.filter((person) => {
    const relationWords = getQuestionWords(person.relation)
    return relationWords.length > 0 && relationWords.every((word) => words.includes(word))
  })
}

function describePerson({ name, relation, note }, t) {
  const sentence = t('answerPerson', { name, relation: relation.toLowerCase() })
  if (!note) return sentence
  return `${sentence} ${note}${/[.!?।]$/.test(note) ? '' : t('fullStop')}`
}

// If the question names someone, only that person's number is offered.
function answerCall(words, contacts, people, t) {
  const named = findPeople(words, contacts)[0]
  const contact = named || (people.length === 0 ? contacts[0] : null)
  if (!contact) return null
  const text = t('answerCall', { name: contact.name, relation: contact.relation.toLowerCase() })
  return { text, contact }
}

function describeDate(now, t) {
  return t('answerDate', { weekday: getWeekday(now, t('locale')), date: getLongDate(now, t('locale')) })
}

function describeRoutine({ title, time }, t) {
  return t('answerRoutine', { title, time: formatTime(time, t) })
}

// Never tells the person to take a late medicine: they are asked to check first.
function addLateMedicines(text, { lateMedicines }, t) {
  return [text, ...lateMedicines.map(({ title }) => t('askBeforeTaking', { title }))].join(' ')
}

function describeToday(data, now, t) {
  if (data.routines.length === 0) return t('answerNoPlan')
  const list = sortByTime(data.routines).map((routine) => describeRoutine(routine, t))
  const plan = t('answerPlan', { routines: list.join(t('listGap')) })
  return addLateMedicines(plan, getDayState(data, now), t)
}

// Follows the same rules as the card on the Today page.
function describeNext(data, now, t) {
  const state = getDayState(data, now)
  const answers = {
    empty: () => t('answerNoPlan'),
    allDone: () => t('allDone'),
    now: () => t('answerNow', { routine: describeRoutine(state.routine, t) }),
    next: () => t('answerNext', { routine: describeRoutine(state.routine, t) }),
    left: () => t('answerLeft'),
  }
  return addLateMedicines(answers[state.kind](), state, t)
}
