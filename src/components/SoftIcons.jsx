// Original icons with a soft 3D look: a gentle gradient, a highlight and a small
// shadow. They are decoration, so always put a word beside or below them.

// The colours are shared by all icons. Layout draws this once on every page.
export function IconColours() {
  return (
    <svg width="0" height="0" className="icon-colours" aria-hidden="true">
      <defs>
        <Colour id="soft-blue" from="#6BA6E8" to="#1D5FA8" />
        <Colour id="soft-sky" from="#7CC6E6" to="#1A6488" />
        <Colour id="soft-red" from="#EC7468" to="#B3261E" />
        <Colour id="soft-gold" from="#FFD07A" to="#EE9620" />
        <Colour id="soft-white" from="#FFFFFF" to="#CFDFF2" />
      </defs>
    </svg>
  )
}

function Colour({ id, from, to }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  )
}

function SoftIcon({ look, children }) {
  return (
    <span className={`soft-icon soft-icon-${look}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <ellipse cx="24" cy="44" rx="15" ry="2.5" fill="#1B2A3A" opacity="0.13" />
        {children}
      </svg>
    </span>
  )
}

const highlight = { fill: 'none', stroke: '#FFFFFF', strokeLinecap: 'round', opacity: 0.6 }

export function HomeSoftIcon() {
  return (
    <SoftIcon look="blue">
      <path d="M10 22v17a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4V22L24 10z" fill="url(#soft-white)" />
      <path d="M21 4.8 4.6 19a3.4 3.4 0 0 0 4.4 5.2L24 11.5l15 12.7a3.4 3.4 0 0 0 4.4-5.2L27 4.8a4.6 4.6 0 0 0-6 0z" fill="url(#soft-blue)" />
      <rect x="19" y="27" width="10" height="16" rx="3" fill="url(#soft-gold)" />
      <path d="M9 19.5 22.5 8" strokeWidth="2" {...highlight} />
    </SoftIcon>
  )
}

export function DaySoftIcon() {
  return (
    <SoftIcon look="blue">
      <rect x="6" y="9" width="36" height="34" rx="8" fill="url(#soft-white)" />
      <path d="M6 20v-3a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v3z" fill="url(#soft-blue)" />
      <rect x="14" y="4" width="5" height="10" rx="2.5" fill="url(#soft-gold)" />
      <rect x="29" y="4" width="5" height="10" rx="2.5" fill="url(#soft-gold)" />
      <path d="m16 31 6 6 11-12" fill="none" stroke="url(#soft-blue)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 16.5c0-2 1.5-3.5 3.5-3.5" strokeWidth="2" {...highlight} />
    </SoftIcon>
  )
}

export function FamilySoftIcon() {
  return (
    <SoftIcon look="blue">
      <circle cx="33" cy="16" r="7" fill="url(#soft-gold)" />
      <path d="M21 42c0-9 5-15 12-15s12 6 12 15z" fill="url(#soft-gold)" />
      <circle cx="17" cy="14" r="9" fill="url(#soft-blue)" />
      <path d="M2 43c0-11 6-17 15-17s15 6 15 17z" fill="url(#soft-blue)" />
      <path d="M11.5 12.5c.6-2.5 2.2-4 4.5-4.5M7 37c.6-3 2-5 4-6" strokeWidth="2.2" {...highlight} />
    </SoftIcon>
  )
}

export function MusicSoftIcon() {
  return (
    <SoftIcon look="sky">
      <path d="M16 13.5 42 7v26h-6V18.5L22 22v16h-6z" fill="url(#soft-sky)" />
      <ellipse cx="14.5" cy="37" rx="8" ry="6" fill="url(#soft-sky)" />
      <ellipse cx="34.5" cy="33" rx="8" ry="6" fill="url(#soft-sky)" />
      <path d="M19 15.7 38.5 11M9.5 36c.6-1.8 2-2.8 4-3M29.5 32c.6-1.8 2-2.8 4-3" strokeWidth="2" {...highlight} />
    </SoftIcon>
  )
}

export function HelpSoftIcon() {
  return (
    <SoftIcon look="red">
      <path d="M13.5 5.5c-4 .3-8 3.6-7.5 9C7.5 29 19 40.5 33.5 42c5.4.5 8.7-3.5 9-7.5.1-1.7-.8-3-2.3-3.8l-6.7-3.4c-1.7-.8-3.5-.5-4.7.8l-2.3 2.5c-4.2-2-7.1-4.9-9.1-9.1l2.5-2.3c1.3-1.2 1.6-3 .8-4.7l-3.4-6.7c-.8-1.5-2.1-2.4-3.8-2.3z" fill="url(#soft-red)" />
      <path d="M10 14.5c0-2.5 1.3-4.2 3.5-4.8" strokeWidth="2.4" {...highlight} />
      <path d="M31 14a8 8 0 0 1 4 4M32.5 6.5A16 16 0 0 1 42 16" fill="none" stroke="url(#soft-gold)" strokeWidth="3.4" strokeLinecap="round" />
    </SoftIcon>
  )
}
