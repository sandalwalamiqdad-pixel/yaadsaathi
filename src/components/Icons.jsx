// Simple line icons. Each one is decoration, so always put a word beside it.
function Icon({ children }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <Icon>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </Icon>
  )
}

export function CalendarIcon() {
  return (
    <Icon>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </Icon>
  )
}

export function FamilyIcon() {
  return (
    <Icon>
      <circle cx="9" cy="7" r="4" />
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </Icon>
  )
}

export function PlayIcon() {
  return (
    <Icon>
      <path d="M6 3l14 9-14 9z" />
    </Icon>
  )
}

export function ChevronIcon() {
  return (
    <Icon>
      <path d="M6 9l6 6 6-6" />
    </Icon>
  )
}

export function PinIcon() {
  return (
    <Icon>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </Icon>
  )
}

export function TickIcon() {
  return (
    <Icon>
      <path d="M20 6L9 17l-5-5" />
    </Icon>
  )
}

export function HeartIcon() {
  return (
    <Icon>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z" />
    </Icon>
  )
}

export function SpeakerIcon() {
  return (
    <Icon>
      <path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
    </Icon>
  )
}

export function StopIcon() {
  return (
    <Icon>
      <rect x="5" y="5" width="14" height="14" rx="2" />
    </Icon>
  )
}

export function NoteIcon() {
  return (
    <Icon>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </Icon>
  )
}

export function BellIcon() {
  return (
    <Icon>
      <path d="M5 17c1.5-2 2-4 2-7a5 5 0 0 1 10 0c0 3 .5 5 2 7zM10 21h4" />
    </Icon>
  )
}

export function GlobeIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2c5 5.5 5 14.5 0 20M12 2c-5 5.5-5 14.5 0 20" />
    </Icon>
  )
}

// Two phones side by side
export function PhonesIcon() {
  return (
    <Icon>
      <rect x="2" y="3" width="9" height="16" rx="2" />
      <rect x="14" y="6" width="8" height="15" rx="2" />
      <path d="M6 16h1M17.5 18h1" />
    </Icon>
  )
}

export function PersonIcon() {
  return (
    <Icon>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </Icon>
  )
}

export function StartAgainIcon() {
  return (
    <Icon>
      <path d="M4 4v6h6M4.5 10a8.5 8.5 0 1 1-.5 5" />
    </Icon>
  )
}

// A pencil that writes a message
export function PencilIcon() {
  return (
    <Icon>
      <path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4M14 21h7" />
    </Icon>
  )
}

function FoodIcon() {
  return (
    <Icon>
      <path d="M3 11h18a9 9 0 0 1-18 0zM8 21h8M9 7c-1-1 1-2 0-4M14 7c-1-1 1-2 0-4" />
    </Icon>
  )
}

function MedicineIcon() {
  return (
    <Icon>
      <rect x="2" y="7" width="20" height="10" rx="5" />
      <path d="M12 7v10" />
    </Icon>
  )
}

function WalkIcon() {
  return (
    <Icon>
      <circle cx="13" cy="3.5" r="2" />
      <path d="M12.5 8.5L11 14l3.5 3 1.5 5M11 14l-1 4-3 4M12.5 8.5L8 10.5 7 14M12.5 8.5l2.5 3.5 3.5 1" />
    </Icon>
  )
}

function ClockIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </Icon>
  )
}

const routineIcons = { food: FoodIcon, medicine: MedicineIcon, walk: WalkIcon }

// Picks the picture for a routine. A clock is used for anything else.
export function RoutineIcon({ name }) {
  const Picture = routineIcons[name] || ClockIcon
  return <Picture />
}
