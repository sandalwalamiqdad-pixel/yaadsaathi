import { ChevronIcon } from './Icons.jsx'

// A part of the caregiver page that opens and closes, so the page stays short on phones.
// "icon" is a small picture beside the title. "look" is an extra style, for example 'easy'.
export default function Section({ title, detail, icon, look, headingRef, children }) {
  return (
    <details className={look ? `card section section-${look}` : 'card section'}>
      <summary>
        {icon && <span className="section-icon">{icon}</span>}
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
