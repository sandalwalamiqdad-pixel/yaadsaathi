import { useState } from 'react'
import { answerQuestion } from '../lib/answer.js'
import CallButton from './CallButton.jsx'

export default function QuestionHelper({ data }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)

  const firstPerson = data.family[0]
  const examples = ['What do I do today?']
  if (firstPerson) examples.unshift(`Who is ${firstPerson.name}?`)

  function ask(text) {
    setQuestion(text)
    setAnswer(
      text.trim() === ''
        ? { text: 'Please write a question first.' }
        : answerQuestion(text, data, new Date()),
    )
  }

  return (
    <section className="card">
      <h2>Ask a question</h2>
      <form
        className="question-form"
        onSubmit={(event) => {
          event.preventDefault()
          ask(question)
        }}
      >
        <label htmlFor="question">Your question</label>
        <div className="question-row">
          <input
            id="question"
            type="text"
            value={question}
            maxLength={120}
            autoComplete="off"
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button type="submit" className="button">Ask</button>
        </div>
      </form>

      <div role="status">
        {answer && <p className="answer">{answer.text}</p>}
      </div>
      {answer?.contact && <CallButton key={answer.contact.id} contact={answer.contact} />}

      <div className="examples" role="group" aria-label="Example questions">
        {examples.map((example) => (
          <button key={example} type="button" className="button button-outline" onClick={() => ask(example)}>
            {example}
          </button>
        ))}
      </div>
    </section>
  )
}
