import { useEffect, useRef, useState } from 'react'

const getRecognition = () => window.SpeechRecognition || window.webkitSpeechRecognition

// Turns speech into text with the browser's own speech recognition.
// "onText" receives the words. "canListen" is false if the browser has none.
export function useMic(locale, onText) {
  const [isListening, setIsListening] = useState(false)
  const [hasProblem, setHasProblem] = useState(false)
  const currentRef = useRef(null)

  // Stop listening when the caregiver leaves the page.
  useEffect(() => () => currentRef.current?.abort(), [])

  function start() {
    const Recognition = getRecognition()
    const mic = new Recognition()
    mic.lang = locale
    mic.onresult = (event) => {
      const words = [...event.results].slice(event.resultIndex).map((result) => result[0].transcript)
      onText(words.join(' ').trim())
    }
    mic.onerror = (event) => {
      if (event.error !== 'aborted') setHasProblem(true)
    }
    mic.onend = () => {
      currentRef.current = null
      setIsListening(false)
    }
    setHasProblem(false)
    try {
      mic.start()
      currentRef.current = mic
      setIsListening(true)
    } catch {
      setHasProblem(true)
    }
  }

  // The words heard so far still arrive.
  const stop = () => currentRef.current?.stop()

  return { canListen: Boolean(getRecognition()), isListening, hasProblem, start, stop }
}
