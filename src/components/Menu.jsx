import { NavLink } from 'react-router-dom'
import { DaySoftIcon, FamilySoftIcon, HelpSoftIcon, HomeSoftIcon, MusicSoftIcon } from './SoftIcons.jsx'

const pages = [
  { path: '/', name: 'Home', Icon: HomeSoftIcon },
  { path: '/day', name: 'My Day', Icon: DaySoftIcon },
  { path: '/family', name: 'My Family', Icon: FamilySoftIcon },
  { path: '/music', name: 'Music', Icon: MusicSoftIcon },
  { path: '/help', name: 'Help', Icon: HelpSoftIcon },
]

// At the bottom on phones and tablets, on the left on laptops.
// NavLink adds the class "active" and tells screen readers which page is open.
export default function Menu() {
  return (
    <nav className="menu" aria-label="Menu">
      {pages.map(({ path, name, Icon }) => (
        <NavLink key={path} to={path} end className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}>
          <Icon />
          {name}
        </NavLink>
      ))}
    </nav>
  )
}
