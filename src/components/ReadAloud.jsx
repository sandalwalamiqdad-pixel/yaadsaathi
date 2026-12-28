import { canSpeak, useSpeech } from '../lib/useSpeech.js'
import { SpeakerIcon, StopIcon } from './Icons.jsx'

export default function ReadAloud({ text }) {
  const { isReading, read, stop } = useSpeech()
  if (!canSpeak) return null

  return (
    <button
      type="button"
      className="button button-outline read-aloud"
      onClick={() => (isReading ? stop() : read(text))}
    >
      {isReading ? <StopIcon /> : <SpeakerIcon />}
      {isReading ? 'Stop reading' : 'Read aloud'}
    </button>
  )
}
