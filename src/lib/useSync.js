import { useEffect } from 'react'
import { WAITING_EVENT } from './storage.js'
import { sync } from './sync.js'

const CHECK_MILLISECONDS = 25_000

// Decides when to sync: a page opens, something was changed, the page is seen
// again, or the internet is back. The caregiver page also checks every 25 seconds, so a tap shows within 30.
export function useSync(pathname) {
  useEffect(() => {
    const syncIfVisible = () => {
      if (!document.hidden) sync()
    }
    sync()
    window.addEventListener(WAITING_EVENT, sync)
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', syncIfVisible)
    const timer = pathname === '/caregiver' ? setInterval(syncIfVisible, CHECK_MILLISECONDS) : null

    return () => {
      window.removeEventListener(WAITING_EVENT, sync)
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', syncIfVisible)
      clearInterval(timer)
    }
  }, [pathname])
}
