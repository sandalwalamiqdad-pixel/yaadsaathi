import { useLanguage } from '../i18n/LanguageContext.js'

const languages = [
  { code: 'en', name: 'English', locale: 'en-IN' },
  { code: 'hi', name: 'हिन्दी', locale: 'hi-IN' },
]

// "English | हिन्दी". Used in the footer and on the caregiver page.
export default function LanguageSwitch() {
  const { language, t, changeLanguage } = useLanguage()

  return (
    <div className="language-switch" role="group" aria-label={t('language')}>
      {languages.map(({ code, name, locale }) => (
        <button
          key={code}
          type="button"
          lang={locale}
          aria-pressed={language === code}
          onClick={() => changeLanguage(code)}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
