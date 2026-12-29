import { createContext, useContext } from 'react'

export const LanguageContext = createContext(null)

// Gives { language, t, changeLanguage } to any page or component.
export function useLanguage() {
  return useContext(LanguageContext)
}
