import Link from 'next/link'
import { mailto, whatsappLink } from '@/lib/links'
import { SOCIAL_ICONS } from './Icons'
import { FormShell, ContactFields, Consent } from './Forms'

const SOCIAL_NAMES = { instagram: 'Instagram', facebook: 'Facebook', x: 'X', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' }

export default function Footer({ settings: s = {} }) {
  const news = s.newsletter || {}
  return (
    <footer className="footer" id="contact">
      <div className="footer-top">
        <div className="footer-news">
          {news.eyebrow && <p className="eyebrow">{news.eyebrow}</p>}
          {news.title && <h2 className="h3" style={{ marginTop: 14 }}>{news.title}</h2>}
          {news.text && <p>{news.text}</p>}
          <FormShell
            kind="newsletterSignup"
            className="form form--news"
            submitLabel="Subscribe"
            contact={{ email: s.email, whatsapp: s.whatsapp }}
          >
            <ContactFields hideLabels compact />
            <Consent />
          </FormShell>
        </div>
        <div className="footer-cols">
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/speaking">Speaking</Link></li>
              <li><Link href="/coaching">Programmes</Link></li>
              <li><Link href="/books">Books &amp; Resources</Link></li>
              <li><Link href="/purpose-conference">Purpose Conference</Link></li>
              <li><Link href="/events">Events</Link></li>
              <li><Link href="/impact">Impact</Link></li>
              <li><Link href="/testimonials">Testimonials</Link></li>
              <li><Link href="/partnership">Partnerships</Link></li>
              <li><Link href="/media">Media &amp; press</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3>Work with me</h3>
            <ul>
              <li><Link href="/books">Books &amp; educational products</Link></li>
              <li><Link href="/coaching#apply">365-day teen mentorship</Link></li>
              <li><Link href="/coaching#parents">Parent counselling</Link></li>
              <li><Link href="/speaking#invite">Book a speaking engagement</Link></li>
              <li><Link href="/work-with-me">All ways to work with me</Link></li>
            </ul>
          </div>
          <div>
            <h3>Get in touch</h3>
            <ul>
              <li><Link href="/contact">Send a message</Link></li>
              {s.email && <li><a href={mailto(s.email)}>{s.email}</a></li>}
              {s.whatsapp && (
                <li><a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener">{s.phone || `+${s.whatsapp}`}</a></li>
              )}
              {s.location && <li>{s.location}</li>}
            </ul>
            <div className="socials">
              {Object.keys(SOCIAL_NAMES).map((k) =>
                s.socials?.[k] ? (
                  <a key={k} href={s.socials[k]} target="_blank" rel="noopener" aria-label={SOCIAL_NAMES[k]}>
                    {SOCIAL_ICONS[k]}
                  </a>
                ) : null,
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="footer-mark" aria-hidden="true">{s.siteName}</p>
      {s.footerQuote && <p className="footer-quote serif">“{s.footerQuote.replace(/^[“"]|[”"]$/g, '')}”</p>}
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {s.siteName}. All rights reserved. · <Link href="/privacy">Privacy Policy</Link>
        </span>
        {s.footerNote && <span>{s.footerNote}</span>}
      </div>
    </footer>
  )
}
