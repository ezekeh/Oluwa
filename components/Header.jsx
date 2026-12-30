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

  // Clear top-level navigation anchored around her 3 core commercial pillars:
  // Educational Products (Books & Resources), Mentorship, and Speaking Engagements.
  const menu = [
    {
      label: 'About', href: '/about',
      items: [['My story', '/about#story'], ['Pure & Sane Impact Foundation', '/about#impact'], ['What I believe', '/about#beliefs']],
    },
    {
      label: 'Books & Resources', href: '/books', isNew: anyNew,
      items: [...books.map((b) => [b.title, `/books#${b.slug}`, b.isNew]), ['Product ecosystem', '/books#ecosystem'], ['Bulk orders for schools', '/books#bulk']],
    },
    {
      label: 'Mentorship', href: '/coaching',
      items: [['365-day teen mentorship', '/coaching#mentorship'], ['Parent counselling', '/coaching#parents'], ['Schools & organisations', '/coaching#schools'], ['Apply now', '/coaching#apply']],
    },
    {
      label: 'Speaking', href: '/speaking',
      items: [['Speaker profile', '/speaking#profile'], ['Keynote topics', '/speaking#topics'], ['Purpose Conference', '/purpose-conference'], ['Events & highlights', '/events'], ['Book Oluwatosin to speak', '/speaking#invite']],
    },
    {
      label: 'Impact', href: '/impact',
      items: [['Impact & stories', '/impact'], ['Testimonials', '/testimonials'], ['Partnerships', '/partnership'], ['Media & press', '/media'], ['Blog', '/blog']],
    },
    { label: 'Contact', href: '/contact' },
  ]

  return (
    <>
      {showBar && (
        <Link className="announce" href={bar.href} prefetch={false}>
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
        <Link className="brand" href="/" prefetch={false}>{siteName}</Link>
        <nav className="nav-main" aria-label="Main">
          <ul className="menu">
            {menu.map((m) => (
              <li key={m.href}>
                <Link className="menu-link" href={m.href} prefetch={false} aria-current={current(m.href)}>
                  {m.label} {m.isNew && <NewBadge />}
                  {m.items && <ChevronDown />}
                </Link>
                {m.items && (
                  <ul className="dropdown">
                    {m.items.map(([label, href, isNew]) => (
                      <li key={href}>
                        <Link href={href} prefetch={false}>{label} {isNew && <NewBadge />}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-actions">
          <Link className="text-link" href="/speaking#invite" prefetch={false}>Invite me to speak</Link>
          <Link className="pill nav-cta" href="/coaching#apply" prefetch={false}>Join mentorship</Link>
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
        <Link href="/about" prefetch={false}>About Oluwatosin</Link>
        <Link href="/about#story" prefetch={false}>My story</Link>
        <Link href="/about#experience" prefetch={false}>Experience &amp; expertise</Link>
        <h3>Books &amp; Resources</h3>
        {newBooks.map((b) => (
          <Link key={b.slug} href={`/books#${b.slug}`} prefetch={false}>{b.title} <NewBadge /></Link>
        ))}
        <Link href="/books#shop" prefetch={false}>All books &amp; resources</Link>
        <h3>Mentorship</h3>
        <Link href="/coaching#mentorship" prefetch={false}>365-day teen mentorship</Link>
        <Link href="/coaching#parents" prefetch={false}>Parent counselling</Link>
        <Link href="/coaching#schools" prefetch={false}>Schools &amp; organisations</Link>
        <Link href="/work-with-me" prefetch={false}>All ways to work with me</Link>
        <h3>Speaking</h3>
        <Link href="/speaking" prefetch={false}>Speaker profile &amp; topics</Link>
        <Link href="/speaking#invite" prefetch={false}>Book Oluwatosin to speak</Link>
        <Link href="/purpose-conference" prefetch={false}>Purpose Conference</Link>
        <Link href="/events" prefetch={false}>Events &amp; highlights</Link>
        <h3>Impact</h3>
        <Link href="/impact" prefetch={false}>Impact &amp; stories</Link>
        <Link href="/testimonials" prefetch={false}>Testimonials</Link>
        <Link href="/about#impact" prefetch={false}>Pure &amp; Sane Impact Foundation</Link>
        <Link href="/partnership" prefetch={false}>Partnerships</Link>
        <Link href="/media" prefetch={false}>Media &amp; press</Link>
        <Link href="/blog" prefetch={false}>Blog</Link>
        <h3>Get in touch</h3>
        <Link href="/contact" prefetch={false}>Contact</Link>
        <Link className="pill" href="/coaching#apply" prefetch={false}>Join mentorship</Link>
      </div>
    </>
  )
}
