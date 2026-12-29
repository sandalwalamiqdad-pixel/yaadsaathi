import { helplines } from '../data/helplines.js'
import { getCallLink } from '../lib/links.js'
import { PhoneIcon } from './Icons.jsx'

export default function Helplines() {
  return (
    <section className="card">
      <h2>Helplines for families</h2>
      <ul className="helplines">
        {helplines.map((helpline) => (
          <li key={helpline.phone}>
            <a href={getCallLink(helpline.phone)}>
              <PhoneIcon />
              <span>
                {helpline.name}{' '}
                <strong>{helpline.phone}</strong>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
