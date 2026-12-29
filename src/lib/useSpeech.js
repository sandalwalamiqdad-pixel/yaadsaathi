import { useEffect, useRef, useState } from 'react'

const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

function findHindiVoice() {
  // Some phones write "hi_IN" instead of "hi-IN".
  return window.speechSynthesis.getVoices().find((voice) => /^hi\b|^hi_/i.test(voice.lang))
}

// The phone's Hindi voice, if it has one. The list of voices can arrive late.
function useHindiVoice() {
  const [voice, setVoice] = useState(() => (canSpeak() ? findHindiVoice() : undefined))

  useEffect(() => {
    if (!canSpeak()) return
    const speech = window.speechSynthesis
    const update = () => setVoice(findHindiVoice())
    update()
    speech.addEventListener?.('voiceschanged', update)
    return () => speech.removeEventListener?.('voiceschanged', update)
  }, [])

  return voice
}

// Reads text aloud with the browser's own voice. Nothing starts by itself.
// "canRead" is false when there is no speech, or no Hindi voice for Hindi.
export function useSpeech(locale) {
  const [isReading, setIsReading] = useState(false)
  const hindiVoice = useHindiVoice()
  const isHindi = locale === 'hi-IN'
  // The sentences being read now. An old reading must not change the button.
  const currentRef = useRef(null)

  // Stop when the person leaves the page or changes the language.
  useEffect(() => {
    return () => {
      if (canSpeak() && currentRef.current) window.speechSynthesis.cancel()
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
    const sentences = text.split(/(?<=[.!?।])\s+/).map((sentence) => {
      const speech = new SpeechSynthesisUtterance(sentence)
      speech.lang = locale
      if (isHindi) speech.voice = hindiVoice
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

  return { canRead: canSpeak() && (!isHindi || Boolean(hindiVoice)), isReading, read, stop }
}
