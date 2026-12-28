import { useEffect, useState } from 'react'

// Gives the current time and keeps it fresh while the page is open.
export function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const update = () => setNow(new Date())
    const timer = setInterval(update, 10_000)
    // Phones pause timers when asleep, so also update when the page is seen again.
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return now
}
