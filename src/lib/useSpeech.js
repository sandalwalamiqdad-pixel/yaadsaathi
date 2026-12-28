import { useEffect, useRef, useState } from 'react'

export const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

// Reads text aloud with the browser's own voice. Nothing starts by itself.
export function useSpeech() {
  const [isReading, setIsReading] = useState(false)
  // The sentences being read now. An old reading must not change the button.
  const currentRef = useRef(null)

  // Stop when the person leaves the page.
  useEffect(() => {
    return () => {
      if (canSpeak && currentRef.current) window.speechSynthesis.cancel()
    }
  }, [])

  function stop() {
    currentRef.current = null
    window.speechSynthesis.cancel()
    setIsReading(false)
  }

  function read(text) {
    window.speechSynthesis.cancel()
    // Some browsers stop in the middle of long text, so read one sentence at a time.
    const sentences = text.split(/(?<=[.!?])\s+/).map((sentence) => {
      const speech = new SpeechSynthesisUtterance(sentence)
      speech.lang = 'en-IN'
      speech.rate = 0.9
      return speech
    })

    const finish = () => {
      if (currentRef.current !== sentences) return
      currentRef.current = null
      setIsReading(false)
    }
    sentences.at(-1).onend = finish
    sentences.forEach((speech) => {
      speech.onerror = finish
    })

    currentRef.current = sentences
    setIsReading(true)
    sentences.forEach((speech) => window.speechSynthesis.speak(speech))
  }

  return { isReading, read, stop }
}
