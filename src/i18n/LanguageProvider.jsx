import { useEffect, useState } from 'react'
import { loadData, saveData } from '../lib/storage.js'
import { LanguageContext } from './LanguageContext.js'
import { getTranslator } from './translate.js'

// Remembers the chosen language and shares it with every page.
export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => (loadData().language === 'hi' ? 'hi' : 'en'))
  const t = getTranslator(language)
  const locale = t('locale')

  // Tells browsers and screen readers which language the page is in.
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  function changeLanguage(newLanguage) {
    setLanguage(newLanguage)
    saveData({ language: newLanguage })
  }

  return <LanguageContext value={{ language, t, changeLanguage }}>{children}</LanguageContext>
}
