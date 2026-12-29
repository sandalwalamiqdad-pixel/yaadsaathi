import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')

  return (
    <section className="card">
      <h1>Page not found</h1>
      <p>This page is not here. Please tap Home to go back.</p>
      <Link to="/" className="button">Home</Link>
    </section>
  )
}
