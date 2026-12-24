'use client'
// Launch bar + navigation + phone menu. The menu layout lives here in code
// (it matches the page sections); the books in it come from Sanity automatically.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, ChevronDown, Burger } from './Icons'

const NewBadge = () => <span className="new-badge">New</span>

export default function Header({ siteName, bar, books = [] }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const anyNew = books.some((b) => b.isNew)
  const newBooks = books.filter((b) => b.isNew)

  // Close the phone menu when the page changes or Escape is pressed.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const current = (path) => (pathname === path ? 'page' : undefined)
  // The launch bar is hidden on the page it points to (the bookshop is the launch).
  const barPath = bar?.href?.split('#')[0]
  const showBar = bar?.show && bar?.href && barPath !== pathname

  const menu = [
    {
      label: 'About', href: '/about',
      items: [['My story', '/about#story'], ['What I believe', '/about#beliefs'], ['Impact & stories', '/impact']],
    },
    {
      label: 'Shop Books', href: '/books', isNew: anyNew,
      items: [...books.map((b) => [b.title, `/books#${b.slug}`, b.isNew]), ['Bulk orders for schools', '/books#bulk']],
    },
    {
      label: 'Coaching', href: '/coaching',
      items: [['365-day mentorship', '/coaching#mentorship'], ['Parent counselling', '/coaching#parents'], ['Schools & organisations', '/coaching#schools'], ['Apply now', '/coaching#apply']],
    },
    {
      label: 'Events', href: '/events',
      items: [['Events & highlights', '/events'], ['Purpose Conference', '/purpose-conference'], ['Invite to speak', '/speaking']],
    },
    {
      label: 'Work with me', href: '/work-with-me',
      items: [['All ways to work with me', '/work-with-me'], ['Partnerships', '/partnership'], ['Media & press', '/media'], ['Blog', '/blog']],
    },
    { label: 'Contact', href: '/contact' },
  ]

  return (
    <>
      {showBar && (
        <Link className="announce" href={bar.href}>
          {bar.tag && <span className="announce-tag">{bar.tag}</span>}
          <span className="announce-text">
            {bar.boldText && <b>{bar.boldText}</b>} {bar.text && <span className="announce-long">{bar.text}</span>}
          </span>
          {bar.label && (
            <span className="announce-cta">
              <span className="announce-cta-text">{bar.label}</span>
              <ArrowRight />
            </span>
          )}
        </Link>
      )}

      <header className="nav">
        <Link className="brand" href="/">{siteName}</Link>
        <nav className="nav-main" aria-label="Main">
          <ul className="menu">
            {menu.map((m) => (
              <li key={m.href}>
                <Link className="menu-link" href={m.href} aria-current={current(m.href)}>
                  {m.label} {m.isNew && <NewBadge />}
                  {m.items && <ChevronDown />}
                </Link>
                {m.items && (
                  <ul className="dropdown">
                    {m.items.map(([label, href, isNew]) => (
                      <li key={href}>
                        <Link href={href}>{label} {isNew && <NewBadge />}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-actions">
          <Link className="text-link" href="/events#invite">Invite to speak</Link>
          <Link className="pill nav-cta" href="/coaching#apply">Join mentorship</Link>
          <button
            className="icon-btn burger"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobileMenu"
            onClick={() => setOpen((o) => !o)}
          >
            <Burger />
          </button>
        </div>
      </header>

      <div className={`mobile-menu${open ? ' is-open' : ''}`} id="mobileMenu" onClick={(e) => e.target.closest('a') && setOpen(false)}>
        <h3>About</h3>
        <Link href="/about">About Oluwatosin</Link>
        <Link href="/about#story">My story</Link>
        <Link href="/impact">Impact &amp; stories</Link>
        <h3>Shop Books</h3>
        {newBooks.map((b) => (
          <Link key={b.slug} href={`/books#${b.slug}`}>{b.title} <NewBadge /></Link>
        ))}
        <Link href="/books#shop">All books</Link>
        <h3>Coaching</h3>
        <Link href="/coaching#mentorship">365-day mentorship</Link>
        <Link href="/coaching#parents">Parent counselling</Link>
        <Link href="/coaching#schools">Schools &amp; organisations</Link>
        <h3>Events</h3>
        <Link href="/events">Events &amp; highlights</Link>
        <Link href="/purpose-conference">Purpose Conference</Link>
        <Link href="/speaking">Invite Oluwatosin to speak</Link>
        <h3>Work with me</h3>
        <Link href="/work-with-me">All ways to work with me</Link>
        <Link href="/partnership">Partnerships</Link>
        <Link href="/media">Media &amp; press</Link>
        <Link href="/blog">Blog</Link>
        <h3>Get in touch</h3>
        <Link href="/contact">Contact</Link>
        <Link className="pill" href="/coaching#apply">Join mentorship</Link>
      </div>
    </>
  )
}
