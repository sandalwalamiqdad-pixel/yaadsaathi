import { helplines } from '../data/helplines.js'
import { useLanguage } from '../i18n/LanguageContext.js'
import { getCallLink } from '../lib/links.js'
import { PhoneIcon } from './Icons.jsx'

export default function Helplines() {
  const { t } = useLanguage()

  return (
    <section className="card">
      <h2>{t('helplinesTitle')}</h2>
      <ul className="helplines">
        {helplines.map((helpline) => (
          <li key={helpline.phone}>
            <a href={getCallLink(helpline.phone)}>
              <PhoneIcon />
              <span>
                {t(helpline.nameKey)}{' '}
                <strong>{helpline.phone}</strong>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
