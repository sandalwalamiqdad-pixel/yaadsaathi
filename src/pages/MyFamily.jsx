import { useState } from 'react'
import QuestionHelper from '../components/QuestionHelper.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { loadData } from '../lib/storage.js'

export default function MyFamily() {
  const [data] = useState(loadData)
  const { family } = data
  const lines = family.map(({ name, relation, note }) => `${name}. ${relation}. ${note || ''}.`)
  const readText = family.length > 0
    ? `This is your family. ${lines.join(' ')}`
    : 'Your family will be shown here soon.'

  return (
    <>
      <TitleBar title="My Family" readText={readText} />

      {family.length === 0 && (
        <p className="card">Your family will be shown here soon.</p>
      )}

      <ul className="list list-two-columns">
        {family.map((member) => (
          <li key={member.id} className="card member">
            {member.photo ? (
              <img className="portrait" src={member.photo} alt={`Drawing of ${member.name}`} />
            ) : (
              <span className="portrait" aria-hidden="true">{member.name.charAt(0)}</span>
            )}
            <div>
              <h2>{member.name}</h2>
              <p className="member-relation">{member.relation}</p>
              <p>{member.note}</p>
            </div>
          </li>
        ))}
      </ul>

      <QuestionHelper data={data} />
    </>
  )
}
