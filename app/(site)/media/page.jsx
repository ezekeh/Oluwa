import { getContent } from '@/lib/fetch'
import { MEDIA_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, Img, delay } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import { ArrowRight, SOCIAL_ICONS } from '@/components/Icons'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/contact.css'
import '@/styles/events.css' // the .form-wrap layout used below
import '@/styles/media.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('mediaPage')

const SOCIAL_CHANNELS = [
  {
    key: 'instagram',
    name: 'Instagram',
    handle: '@tosindavidsat',
    fallbackUrl: 'https://www.instagram.com/tosindavidsat/',
    desc: 'Daily reels, teen mentorship moments, school outreaches and practical parenting tips.',
    cta: 'Follow on Instagram',
  },
  {
    key: 'facebook',
    name: 'Facebook',
    handle: 'fb.com/tosindavidsat',
    fallbackUrl: 'https://www.facebook.com/tosindavidsat',
    desc: 'Community conversations, event announcements, live sessions and family resources.',
    cta: 'Follow on Facebook',
  },
  {
    key: 'x',
    name: 'X (Twitter)',
    handle: '@tosindavidsat',
    fallbackUrl: 'https://x.com/tosindavidsat',
    desc: 'Short reflections on identity, intentional parenting, education and youth culture.',
    cta: 'Follow on X',
  },
  {
    key: 'tiktok',
    name: 'TikTok',
    handle: '@tosindavidsat',
    fallbackUrl: 'https://www.tiktok.com/@tosindavidsat',
    desc: 'Bite-sized clarity and encouragement crafted for teenagers and young adults.',
    cta: 'Follow on TikTok',
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    handle: 'in/tosindavidsat',
    fallbackUrl: 'https://linkedin.com/in/tosindavidsat',
    desc: 'Speaking engagements, school partnerships, foundation impact and leadership.',
    cta: 'Connect on LinkedIn',
  },
]

const fmt = (d) => {
  try {
    return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  } catch {
    return ''
  }
}

export default async function MediaPage() {
  const { page = {}, settings = {}, items = [] } = await getContent(MEDIA_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const hero = page.hero || {}
  const socials = settings.socials || {}

  return (
    <>
      <section className="page-hero" aria-labelledby="media-title">
        <div className="page-hero-card page-hero-card--compact">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1675430428298-ecd1827c18fd?auto=format&fm=webp&fit=crop&w=1440&h=810&q=75"
            srcSet="https://images.unsplash.com/photo-1675430428298-ecd1827c18fd?auto=format&fm=webp&fit=crop&w=768&h=432&q=75 768w, https://images.unsplash.com/photo-1675430428298-ecd1827c18fd?auto=format&fm=webp&fit=crop&w=1200&h=675&q=75 1200w, https://images.unsplash.com/photo-1675430428298-ecd1827c18fd?auto=format&fm=webp&fit=crop&w=1600&h=900&q=75 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            alt="Studio microphone for media interviews, podcasts, and press features"
            className="page-hero-media"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: '62% 45%' }}
          />
          <div className="page-hero-shade" aria-hidden="true" />
          <Eyebrow dot>{hero.eyebrow || 'Media & Press'}</Eyebrow>
          <h1 className="display" id="media-title">
            {hero.title || 'Interviews, features & the work in the news'}
          </h1>
          <p className="lede">
            {hero.text || 'Press about the work, talks and appearances — plus where to follow Oluwatosin online and how to book her for your platform.'}
          </p>
          <div className="actions">
            <a className="btn" href="#enquiries">Media enquiries</a>
            <a className="btn btn--ghost" href="#social">Official channels</a>
          </div>
        </div>
      </section>

      <section className="section section--paper" id="social" aria-labelledby="social-title">
        <div className="section-head">
          <div>
            <Eyebrow>Follow online</Eyebrow>
            <h2 className="h2" id="social-title">Official social channels</h2>
          </div>
        </div>
        <ul className="social-grid">
          {SOCIAL_CHANNELS.map((ch, i) => {
            const href = socials[ch.key] || ch.fallbackUrl
            return (
              <li key={ch.key} className="reveal" style={delay(i, 0.06)}>
                <a className="social-card" href={href} target="_blank" rel="noopener noreferrer">
                  <div className="social-top">
                    <span className="social-icon" aria-hidden="true">{SOCIAL_ICONS[ch.key]}</span>
                    <span className="social-handle">{ch.handle}</span>
                  </div>
                  <h3 className="social-name">{ch.name}</h3>
                  <p className="social-desc">{ch.desc}</p>
                  <span className="social-cta">
                    {ch.cta} <ArrowRight />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="section" aria-labelledby="press-title">
        <div className="section-head">
          <div>
            <Eyebrow>Press &amp; appearances</Eyebrow>
            <h2 className="h2" id="press-title">In the media</h2>
          </div>
        </div>
        {items.length ? (
          <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap: 'var(--gutter)' }}>
            {items.map((item) => {
              const Tag = item.url ? 'a' : 'div'
              return (
                <li key={item._id}>
                  <Tag {...(item.url ? { href: item.url, target: '_blank', rel: 'noopener noreferrer' } : {})} className="panel" style={{ display: 'block', overflow: 'hidden', textDecoration: 'none', color: 'inherit', height: '100%' }}>
                    {item.image?.asset && <Img image={item.image} aspect={16 / 9} widths={[500, 900]} sizes="(max-width:700px) 100vw, 33vw" />}
                    <div style={{ padding: 24 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--lilac)' }}>
                        {[item.type, item.outlet].filter(Boolean).join(' · ') || 'Media'}
                      </p>
                      <h3 style={{ marginTop: 10, fontSize: 22, lineHeight: 1.2 }}>{item.title}</h3>
                      {item.summary && <p style={{ marginTop: 10, color: 'var(--muted)', lineHeight: 1.6 }}>{item.summary}</p>}
                      <p style={{ marginTop: 14, fontSize: 13, color: 'var(--muted)' }}>{fmt(item.date)}</p>
                    </div>
                  </Tag>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="panel" style={{ padding: 'clamp(24px,4vw,48px)' }}>
            <p className="lede">Media features and interviews will appear here. For press enquiries, use the form below.</p>
          </div>
        )}
      </section>

      <section className="section section--paper" id="enquiries" aria-labelledby="enq-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>Media enquiries</Eyebrow>
            <h2 className="h2" id="enq-title">Book Oluwatosin for an interview or feature</h2>
            <p className="lede">For podcasts, TV, radio, print, panels or collaborations, share a few details and the team will respond.</p>
            {settings.email && (
              <p style={{ marginTop: 18, color: 'rgba(27,19,32,.65)' }}>
                Or email <a href={`mailto:${settings.email}`} style={{ color: 'inherit', fontWeight: 600 }}>{settings.email}</a>
              </p>
            )}
          </div>
          <div className="form-card">
            <FormShell kind="contactMessage" formName="Media / press enquiry" submitLabel="Send enquiry" contact={contact}>
              <ContactFields />
              <Field name="subject" label="Enquiry type" options={['Interview', 'Podcast', 'TV / radio', 'Print / online feature', 'Panel / collaboration', 'Other']} />
              <Field name="message" label="Details" type="textarea" full required placeholder="Tell us about your platform, audience and timing." />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand
        cta={{
          eyebrow: 'Speaking',
          title: 'Want the message live, not just on record?',
          text: 'Invite Oluwatosin to speak to your school, church, conference or organisation.',
          primary: { label: 'Invite to speak', to: '/speaking' },
          secondary: { label: 'See impact', to: '/impact' },
        }}
        contact={contact}
      />
    </>
  )
}
