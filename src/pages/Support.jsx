import Helplines from '../components/Helplines.jsx'
import { HeartIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'

const tips = [
  { title: 'Speak calmly', text: 'Use short sentences and share one idea at a time. Give them time to answer.' },
  { title: 'Offer simple choices', text: '"Tea or milk?" is easier to answer than "What would you like?"' },
  { title: 'Do not quiz or argue', text: 'Try not to ask "Do you remember?" If they are upset, listen first, then gently talk about something pleasant.' },
  { title: 'Keep a routine', text: 'Meals, walks and rest at the same time each day can make the day feel familiar.' },
  { title: 'Rest and ask for help', text: 'Caring for someone is hard work. Share tasks with family and friends, and take breaks. You matter too.' },
]

export default function Support() {
  return (
    <>
      <TitleBar theme="day" icon={<HeartIcon />} title="Caregiver support" />
      <p>You are doing important work. These small things may help.</p>

      <ul className="list list-two-columns">
        {tips.map((tip) => (
          <li key={tip.title} className="card">
            <h2>{tip.title}</h2>
            <p>{tip.text}</p>
          </li>
        ))}
      </ul>

      <p className="message">For questions about health or medicine, please ask a doctor.</p>
      <Helplines />
    </>
  )
}
