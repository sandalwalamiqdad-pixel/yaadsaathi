import { HeartIcon } from '../components/Icons.jsx'
import TitleBar from '../components/TitleBar.jsx'

// Phase 2 will replace this message with the real page.
export default function Caregiver() {
  return (
    <>
      <TitleBar theme="day" icon={<HeartIcon />} title="For caregivers" />
      <p className="card">This page is coming soon.</p>
    </>
  )
}
