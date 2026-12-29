import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.js'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function NotFound() {
  const { t } = useLanguage()
  usePageTitle(t('notFound'))

  return (
    <section className="card">
      <h1>{t('notFound')}</h1>
      <p>{t('notFoundText')}</p>
      <Link to="/" className="button">{t('home')}</Link>
    </section>
  )
}
