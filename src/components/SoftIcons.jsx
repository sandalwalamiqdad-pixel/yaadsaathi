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

// The small drawings on the song cards
export function DiyaSoftIcon() {
  return (
    <SoftIcon look="blue">
      <path d="M37 4c5 6.5 7 10 7 13.500a7 7 0 0 1-14 0C30 14 32 10.5 37 4z" fill="url(#soft-gold)" />
      <path d="M37 13c2 2.6 2.8 4 2.8 5.500a2.8 2.8 0 0 1-5.6 0c0-1.5.8-2.9 2.8-5.500z" fill="#FFFFFF" opacity="0.8" />
      <path d="M3 26c9 2.5 24 2.5 33-1l8-2c1 11-8 20-20 20S4 36 3 26z" fill="url(#soft-blue)" />
      <path d="M3 26c9-4 26-4.5 41-3-11 7-32 7.5-41 3z" fill="url(#soft-gold)" />
      <path d="M9.5 33.500c1.3 2.5 3 4.2 5.5 5.5" strokeWidth="2" {...highlight} />
    </SoftIcon>
  )
}

export function RadioSoftIcon() {
  return (
    <SoftIcon look="blue">
      <path d="M12 14 34 4" fill="none" stroke="url(#soft-gold)" strokeWidth="3" strokeLinecap="round" />
      <rect x="4" y="13" width="40" height="30" rx="7" fill="url(#soft-blue)" />
      <circle cx="16.5" cy="28" r="9" fill="url(#soft-white)" />
      <path d="M11.5 25h10M10.5 28.500h12M12 32h9" fill="none" stroke="#1D5FA8" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="29" y="19" width="11" height="7" rx="2" fill="url(#soft-white)" />
      <path d="M35.5 20.500v4" stroke="#1D5FA8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="34.5" cy="34" r="4.5" fill="url(#soft-gold)" />
    </SoftIcon>
  )
}

export function FluteSoftIcon() {
  return (
    <SoftIcon look="blue">
      <g transform="rotate(-38 24 25)">
        <rect x="-1" y="21" width="50" height="8.5" rx="4" fill="url(#soft-gold)" />
        <path d="M4.5 21v8.500M43.5 21v8.5" stroke="#1D5FA8" strokeWidth="3" />
        <g fill="#1B2A3A">
          <circle cx="11.5" cy="25.2" r="2" />
          <circle cx="21" cy="25.2" r="1.7" />
          <circle cx="26.5" cy="25.2" r="1.7" />
          <circle cx="32" cy="25.2" r="1.7" />
          <circle cx="37.5" cy="25.2" r="1.7" />
        </g>
      </g>
      <path d="M12 6.5 20 4.500v9M12 6.500V16" fill="none" stroke="#1D5FA8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="9.8" cy="16" rx="3" ry="2.4" fill="#1D5FA8" />
      <ellipse cx="17.8" cy="13.8" rx="3" ry="2.4" fill="#1D5FA8" />
    </SoftIcon>
  )
}

export function MarigoldSoftIcon() {
  return (
    <SoftIcon look="blue">
      <path d="M24 26c-9-1-16 4-18 14 10 1 17-4 18-14zM24 26c9-1 16 4 18 14-10 1-17-4-18-14z" fill="#1F7A3F" />
      <Marigold x={14} y={26} />
      <Marigold x={34} y={26} />
      <Marigold x={24} y={14} />
    </SoftIcon>
  )
}

// One flower: a ring of round petals, a lighter ring inside and a small centre
function Marigold({ x, y }) {
  const angles = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <g transform={`translate(${x} ${y})`}>
      <g fill="#EE9620">
        {angles.map((angle) => <circle key={angle} cy="-7" r="3.8" transform={`rotate(${angle})`} />)}
      </g>
      <circle r="7.5" fill="#F5A524" />
      <g fill="#FFD07A">
        {angles.map((angle) => <circle key={angle} cy="-3.8" r="2" transform={`rotate(${angle + 22})`} />)}
      </g>
      <circle r="2.4" fill="#EE9620" />
    </g>
  )
}

export function NoteSoftIcon() {
  return (
    <SoftIcon look="blue">
      <path d="M21 6c2 7 15 7 15 18-3-5-8-6.5-10-6.500V36h-5z" fill="url(#soft-blue)" />
      <ellipse cx="18" cy="36.5" rx="8" ry="6" fill="url(#soft-blue)" />
      <path d="M13 35.500c.6-1.8 2-2.8 4-3" strokeWidth="2" {...highlight} />
    </SoftIcon>
  )
}
