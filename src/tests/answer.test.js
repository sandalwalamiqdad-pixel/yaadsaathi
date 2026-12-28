import { describe, expect, it, test } from 'vitest'
import { demoData } from '../data/demoData.js'
import { answerQuestion, MEDICINE_ANSWER, NOT_SURE_ANSWER } from '../lib/answer.js'

const tenAm = new Date(2026, 11, 29, 10, 0)

function ask(question, data = demoData, now = tenAm) {
  return answerQuestion(question, data, now)
}

const ASHA = 'Asha is your daughter. Visits every Sunday.'
const DATE = 'Today is Tuesday, 29 December 2026.'
const PLAN = "Today's plan: Breakfast at 8:00 am, Morning medicine at 9:00 am, Evening walk at 5:00 pm."

test.each([
  ['Who is Asha?', ASHA],
  ['who is my daughter', ASHA],
  ['What do I do today?', PLAN],
  ["What is today's plan?", PLAN],
  ['What is next?', 'Next is Evening walk at 5:00 pm.'],
  ['What day is it?', DATE],
  ['What is the date today?', DATE],
  ['Who should I call?', 'You can call Asha, your daughter.'],
])('answers "%s"', (question, answer) => {
  expect(ask(question).text).toBe(answer)
})

test.each([
  'How many tablets?',
  'Can I stop my medicine?',
  'What is my dose today?',
  'Should I do two PILLS today?',
  'Who is Asha and can I take my medication?',
])('gives no medicine advice for "%s"', (question) => {
  expect(ask(question).text).toBe(MEDICINE_ANSWER)
})

test.each([
  'Where are my keys?',
  'Who is Priya?',
  'Is Asha coming today?',
  'What do I do about my chest pain today?',
  'What is next week?',
  '???',
])('is not sure about "%s" and offers a call', (question) => {
  const answer = ask(question)
  expect(answer.text).toBe(NOT_SURE_ANSWER)
  expect(answer.contact).toEqual(demoData.contacts[0])
})

describe('what is next', () => {
  it('skips a routine that is already done', () => {
    const done = { date: '2026-12-29', times: { 'routine-3': '09:50' } }
    expect(ask('What is next?', { ...demoData, done }).text).toBe('Nothing more is planned for today.')
  })

  it('says when the day is finished', () => {
    const night = new Date(2026, 11, 29, 21, 0)
    expect(ask('What is next?', demoData, night).text).toBe('Nothing more is planned for today.')
  })
})

test('works when the lists are empty', () => {
  const empty = { ...demoData, routines: [], family: [], contacts: [] }
  expect(ask('What do I do today?', empty).text).toBe('Nothing is planned for today.')
  expect(ask('Who should I call?', empty)).toEqual({ text: NOT_SURE_ANSWER, contact: undefined })
})
