import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.js'
import { answerQuestion } from '../lib/answer.js'
import CallButton from './CallButton.jsx'

export default function QuestionHelper({ data }) {
  const { t } = useLanguage()
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)

  const firstPerson = data.family[0]
  const examples = [t('exampleToday')]
  if (firstPerson) examples.unshift(t('exampleWho', { name: firstPerson.name }))

  function ask(text) {
    setQuestion(text)
    setAnswer(
      text.trim() === ''
        ? { text: t('writeQuestion') }
        : answerQuestion(text, data, new Date(), t),
    )
  }

  return (
    <section className="card">
      <h2>{t('askQuestion')}</h2>
      <form
        className="question-form"
        onSubmit={(event) => {
          event.preventDefault()
          ask(question)
        }}
      >
        <label htmlFor="question">{t('yourQuestion')}</label>
        <div className="question-row">
          <input
            id="question"
            type="text"
            value={question}
            maxLength={120}
            autoComplete="off"
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button type="submit" className="button">{t('ask')}</button>
        </div>
      </form>

      <div role="status">
        {answer && <p className="answer">{answer.text}</p>}
      </div>
      {answer?.contact && <CallButton key={answer.contact.id} contact={answer.contact} />}

      <div className="examples" role="group" aria-label={t('exampleQuestions')}>
        {examples.map((example) => (
          <button key={example} type="button" className="button button-outline" onClick={() => ask(example)}>
            {example}
          </button>
        ))}
      </div>
    </section>
  )
}
