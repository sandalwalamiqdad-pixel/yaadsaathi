import { useEffect, useState } from 'react'
import { CONNECTION_EVENT, loadConnection } from './storage.js'

// The connection to other phones, or null. Only the caregiver page shows it.
export function useConnection() {
  const [connection, setConnection] = useState(loadConnection)

  useEffect(() => {
    const update = () => setConnection(loadConnection())
    window.addEventListener(CONNECTION_EVENT, update)
    return () => window.removeEventListener(CONNECTION_EVENT, update)
  }, [])

  return connection
}
