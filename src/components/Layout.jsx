import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { PhoneIcon } from './Icons.jsx'
import Menu from './Menu.jsx'
import { IconColours } from './SoftIcons.jsx'

// The header, menu and footer around every page.
export default function Layout() {
  const { pathname, key } = useLocation()
  const mainRef = useRef(null)

  // After moving to a new page, start at the top. Focus moves too, so keyboard
  // and screen reader users also start there. "default" is the first page load.
  useEffect(() => {
    if (key === 'default') return
    window.scrollTo(0, 0)
    mainRef.current.focus({ preventScroll: true })
  }, [pathname, key])

  return (
    <>
      <IconColours />
      <header className="header">
        <Link to="/" className="brand">
          <img src="/images/forget-me-not.svg" alt="" width="38" height="38" />
          YaadSaathi
        </Link>
        <Link to="/help" className="header-help">
          <PhoneIcon />
          Help
        </Link>
      </header>

      <Menu />

      <main className="main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="footer">
        <Link to="/caregiver">For caregivers</Link>
        <p>YaadSaathi does not diagnose or treat any illness.</p>
      </footer>
    </>
  )
}
