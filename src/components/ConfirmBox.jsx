import { useEffect, useRef } from 'react'

// Asks "are you sure" inside the page. The safe button gets the focus.
export default function ConfirmBox({ question, yesLabel, onYes, onNo }) {
  const noButtonRef = useRef(null)

  useEffect(() => noButtonRef.current.focus(), [])

  return (
    <div className="confirm-box" role="group" aria-label={question}>
      <p>{question}</p>
      <div className="small-buttons">
        <button type="button" className="button" onClick={onYes}>{yesLabel}</button>
        <button type="button" className="button button-outline" ref={noButtonRef} onClick={onNo}>
          Keep
        </button>
      </div>
    </div>
  )
}
