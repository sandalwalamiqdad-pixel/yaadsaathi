import { useState } from 'react'
import QuestionHelper from '../components/QuestionHelper.jsx'
import TitleBar from '../components/TitleBar.jsx'
import { translateDemo } from '../i18n/demoText.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { loadData } from '../lib/storage.js'

export default function MyFamily() {
  const { language, t } = useLanguage()
  const [savedData] = useState(loadData)
  const data = translateDemo(savedData, t)
  const { family } = data
  const lines = family.map(({ name, relation, note }) => `${name}. ${relation}. ${note || ''}.`)
  const readText = family.length > 0
    ? `${t('thisIsYourFamily')} ${lines.join(' ')}`
    : t('familySoon')

  return (
    <>
      <TitleBar title={t('myFamily')} readText={readText} />

      {family.length === 0 && (
        <p className="card">{t('familySoon')}</p>
      )}

      <ul className="list list-two-columns">
        {family.map((member) => (
          <li key={member.id} className="card member">
            {member.photo ? (
              <img className="portrait" src={member.photo} alt={t('drawingOf', { name: member.name })} />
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

      {/* The key clears the old answer when the language changes. */}
      <QuestionHelper key={language} data={data} />
    </>
  )
}
