import { helplines } from '../data/helplines.js'
import { getCallLink } from '../lib/links.js'

export default function Helplines() {
  return (
    <section className="card">
      <h2>Helplines for families</h2>
      <ul className="helplines">
        {helplines.map((helpline) => (
          <li key={helpline.phone}>
            {helpline.name}
            <a href={getCallLink(helpline.phone)} aria-label={`Call ${helpline.name}, ${helpline.phone}`}>
              {helpline.phone}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
