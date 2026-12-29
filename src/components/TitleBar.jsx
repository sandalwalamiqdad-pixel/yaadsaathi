import { usePageTitle } from '../lib/usePageTitle.js'
import ReadAloud from './ReadAloud.jsx'

// The page name, with "Read aloud" beside it on pages that have text to read.
export default function TitleBar({ title, readText }) {
  usePageTitle(title)

  return (
    <div className="title-bar">
      <h1>{title}</h1>
      {readText && <ReadAloud text={readText} />}
    </div>
  )
}
