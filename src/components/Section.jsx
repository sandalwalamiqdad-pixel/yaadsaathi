import { ChevronIcon } from './Icons.jsx'

// A part of the caregiver page that opens and closes, so the page stays short on phones.
export default function Section({ title, detail, headingRef, children }) {
  return (
    <details className="card section">
      <summary>
        <div>
          <h2 ref={headingRef} tabIndex={-1}>{title}</h2>
          {detail && <p className="small-text">{detail}</p>}
        </div>
        <ChevronIcon />
      </summary>
      <div className="section-body">{children}</div>
    </details>
  )
}
