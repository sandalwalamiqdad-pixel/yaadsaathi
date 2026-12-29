import { describe, expect, it, test } from 'vitest'
import { demoData } from '../data/demoData.js'
import { getTranslator } from '../i18n/translate.js'
import { translateDemo } from '../i18n/demoText.js'
import { answerQuestion } from '../lib/answer.js'

const en = getTranslator('en')
const hi = getTranslator('hi')
const tenAm = new Date(2026, 11, 29, 10, 0)

function ask(question, data = demoData, now = tenAm) {
  return answerQuestion(question, data, now, en)
}

const hindiDemo = translateDemo(demoData, hi)
function askInHindi(question, data = hindiDemo) {
  return answerQuestion(question, data, tenAm, hi)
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
  expect(ask(question).text).toBe('Please ask your family or your doctor.')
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
  expect(answer.text).toBe('I am not sure. Let us ask your family.')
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
  expect(ask('Who should I call?', empty)).toEqual({ text: en('answerNotSure'), contact: undefined })
})

describe('Hindi questions', () => {
  const HINDI_ASHA = 'ये आशा हैं। आपसे रिश्ता: बेटी। हर रविवार मिलने आती हैं।'
  const HINDI_DATE = 'आज मंगलवार, 29 दिसंबर 2026 है।'
  const HINDI_PLAN = 'आज के काम: नाश्ता, सुबह 8:00 बजे; सुबह की दवा, सुबह 9:00 बजे; शाम की सैर, शाम 5:00 बजे।'
  const HINDI_NEXT = 'इसके बाद: शाम की सैर, शाम 5:00 बजे।'

  test.each([
    [hi('exampleWho', { name: 'आशा' }), HINDI_ASHA],
    [hi('exampleToday'), HINDI_PLAN],
    ['मेरी बेटी कौन है', HINDI_ASHA],
    ['आज क्या करना है?', HINDI_PLAN],
    ['अब मुझे क्या करना है?', HINDI_NEXT],
    ['आगे क्या है?', HINDI_NEXT],
    ['आज कौन सा दिन है?', HINDI_DATE],
    ['आज कौन-सी तारीख़ है?', HINDI_DATE],
    ['मुझे किसे फ़ोन करना चाहिए?', 'आशा (बेटी) को फ़ोन कीजिए।'],
    ['What do I do today?', HINDI_PLAN],
  ])('answers "%s"', (question, answer) => {
    expect(askInHindi(question).text).toBe(answer)
  })

  it('understands different ways of typing the same letters', () => {
    // The dot in फ़ can be its own character or part of the letter, or left out.
    for (const word of ['फ\u093Cोन', '\u095Eोन', 'फोन']) {
      expect(askInHindi(`किसे ${word} करूँ?`).contact).toEqual(hindiDemo.contacts[0])
    }
  })

  test.each([
    'आज कितनी गोलियाँ लेनी हैं?',
    'क्या मुझे आज दवाई करना है?',
    'दवा की ख़ुराक क्या है?',
    'आशा कौन हैं और मेरी दवाइयाँ क्या हैं?',
    'आज इंजेक्शन है क्या?',
  ])('gives no medicine advice for "%s"', (question) => {
    expect(askInHindi(question)).toEqual({ text: 'कृपया अपने परिवार या डॉक्टर से पूछें।' })
  })

  test.each([
    'मेरी चाबी कहाँ है?',
    'प्रिया कौन हैं?',
    'क्या आशा आज आएँगी?',
    'कल क्या करना है?',
    'आज मुझे क्या नहीं करना है?',
    'सीने में दर्द है, क्या करूँ?',
    'आज कौन है?',
  ])('is not sure about "%s" and offers a call', (question) => {
    expect(askInHindi(question)).toEqual({ text: hi('answerNotSure'), contact: hindiDemo.contacts[0] })
  })
})
