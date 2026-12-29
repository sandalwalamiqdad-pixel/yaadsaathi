import { useEffect, useState } from 'react'
import { loadData, NEW_DATA_EVENT } from './storage.js'

// The saved data for one page. It loads again when another phone changed it.
export function useSavedData() {
  const [data, setData] = useState(loadData)

  useEffect(() => {
    const update = () => setData(loadData())
    window.addEventListener(NEW_DATA_EVENT, update)
    return () => window.removeEventListener(NEW_DATA_EVENT, update)
  }, [])

  return [data, setData]
}
