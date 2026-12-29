import { NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.js'
import { DaySoftIcon, FamilySoftIcon, HelpSoftIcon, HomeSoftIcon, MusicSoftIcon } from './SoftIcons.jsx'

// "nameKey" is the key of the word in src/i18n/en.js and hi.js.
const pages = [
  { path: '/', nameKey: 'home', Icon: HomeSoftIcon },
  { path: '/day', nameKey: 'myDay', Icon: DaySoftIcon },
  { path: '/family', nameKey: 'myFamily', Icon: FamilySoftIcon },
  { path: '/music', nameKey: 'music', Icon: MusicSoftIcon },
  { path: '/help', nameKey: 'helpShort', Icon: HelpSoftIcon },
]

// At the bottom on phones and tablets, on the left on laptops.
// NavLink adds the class "active" and tells screen readers which page is open.
export default function Menu() {
  const { t } = useLanguage()

  return (
    <nav className="menu" aria-label={t('menu')}>
      {pages.map(({ path, nameKey, Icon }) => (
        <NavLink key={path} to={path} end className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}>
          <Icon />
          {t(nameKey)}
        </NavLink>
      ))}
    </nav>
  )
}
