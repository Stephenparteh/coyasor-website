import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import PreviewBanner from './PreviewBanner'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      <PreviewBanner />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {/* Keyed by path so the mobile menu and dropdown close on navigation. */}
      <Navbar key={pathname} />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
