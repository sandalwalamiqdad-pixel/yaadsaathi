import { usePageTitle } from '../lib/usePageTitle.js'

// The pale bar with the page name. "theme" is day, family, music or help.
export default function TitleBar({ theme, icon, title }) {
  usePageTitle(title)

  return (
    <div className={`title-bar title-bar-${theme}`}>
      <span className="title-bar-icon">{icon}</span>
      <h1>{title}</h1>
    </div>
  )
}
