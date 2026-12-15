// Coaching page. Words and pictures come from "Coaching page" in the editor.
import Link from 'next/link'
import { getContent } from '@/lib/fetch'
import { COACHING_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { mailto, whatsappLink } from '@/lib/links'
import { Btn, Eyebrow, Img, Media, delay } from '@/components/ui'
import { ArrowRight, Mail, PickIcon, WhatsApp } from '@/components/Icons'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/coaching.css'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('coachingPage')

const Ticks = ({ items, style }) =>
  items?.length ? (
    <ul className="ticks reveal" style={style}>
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  ) : null

export default async function CoachingPage() {
  const { page = {}, settings = {} } = await getContent(COACHING_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const { hero = {}, mentorship = {}, parents = {}, schools = {}, apply = {} } = page
  const programmes = apply.programmes?.length ? apply.programmes : ['365-day mentorship programme']
  // Buttons that open the form with a programme already chosen.
  const toForm = (programme, label, className = 'btn', arrow = true) =>
    label ? (
      <a className={className} href="#apply" data-programme={programme}>
        {label}
        {arrow && <ArrowRight />}
      </a>
    ) : null

  return (
    <>
      <section className="page-hero" aria-labelledby="coaching-title">
        <div className="split-hero-card">
          <div className="split-hero-copy">
            <Eyebrow>{hero.eyebrow}</Eyebrow>
            <h1 className="display" id="coaching-title">{hero.title}</h1>
            {hero.text && <p className="lede">{hero.text}</p>}
            <div className="actions">
              {hero.primary?.to === '/coaching#apply'
                ? toForm(programmes[0], hero.primary.label, 'btn', false)
                : <Btn link={hero.primary} contact={contact} />}
              <Btn link={hero.secondary} contact={contact} className="btn btn--ghost" />
            </div>
          </div>
          <div className="split-hero-photo">
            <Img image={hero.image} aspect={4 / 5} widths={[600, 960, 1280]} sizes="(max-width: 900px) 100vw, 46vw" priority />
          </div>
        </div>
      </section>

      <nav className="jump" aria-label="On this page">
        <a href="#mentorship">365-day mentorship</a>
        <a href="#parents">Parent counselling</a>
        <a href="#schools">Schools &amp; organisations</a>
        <a href="#apply">Apply</a>
      </nav>

      <section className="section" id="mentorship" aria-labelledby="mentorship-title">
        <div className="split">
          <div>
            <Eyebrow className="reveal">{mentorship.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="mentorship-title" style={{ '--d': '.06s' }}>{mentorship.title}</h2>
            {mentorship.text && <p className="lede reveal" style={{ '--d': '.12s' }}>{mentorship.text}</p>}
            <Ticks items={mentorship.points} style={{ '--d': '.18s' }} />
            <div className="actions reveal" style={{ '--d': '.24s' }}>{toForm(programmes[0], mentorship.buttonLabel)}</div>
          </div>
          {mentorship.image?.asset && (
            <figure className="media-tile reveal">
              <Img image={mentorship.image} aspect={4 / 5} widths={[600, 900, 1200]} sizes="(max-width: 900px) 92vw, 44vw" />
              {(mentorship.tagNumber || mentorship.tagText) && (
                <figcaption className="media-tag">{mentorship.tagNumber && <b>{mentorship.tagNumber}</b>}{mentorship.tagText}</figcaption>
              )}
            </figure>
          )}
        </div>
        {mentorship.steps?.length > 0 && (
          <ol className="how">
            {mentorship.steps.map((s, i) => (
              <li key={s._key} className="reveal" style={delay(i, 0.06)}>
                <p className="how-num">{String(i + 1).padStart(2, '0')}</p>
                <h3>{s.title}</h3>
                {s.text && <p>{s.text}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="section section--paper" id="parents" aria-labelledby="parents-title">
        <div className="split split--flip">
          <div>
            <Eyebrow className="reveal">{parents.eyebrow}</Eyebrow>
            <h2 className="h2 reveal" id="parents-title" style={{ '--d': '.06s' }}>{parents.title}</h2>
            {parents.text && <p className="lede reveal" style={{ '--d': '.12s' }}>{parents.text}</p>}
            <Ticks items={parents.points} style={{ '--d': '.18s' }} />
            <div className="actions reveal" style={{ '--d': '.24s' }}>
              {toForm(programmes[1] || programmes[0], parents.buttonLabel, 'btn btn--dark')}
            </div>
            {parents.book?.slug && (
              <Link className="resource reveal" style={{ '--d': '.3s' }} href={`/books#${parents.book.slug}`}>
                <Img image={parents.book.cover} alt="" widths={[160]} sizes="64px" />
                <span><small>{parents.bookLabel || 'Read alongside'}</small><b>{parents.book.title}</b></span>
              </Link>
            )}
          </div>
          {parents.media && (
            <figure className="media-tile reveal">
              <Media media={parents.media} videoWidth={720} aspect={4 / 5} sizes="(max-width: 900px) 92vw, 44vw" />
              {parents.tag && <figcaption className="media-tag">{parents.tag}</figcaption>}
            </figure>
          )}
        </div>
      </section>

      <section className="section" id="schools" aria-labelledby="schools-title">
        <div className="section-head">
          <div>
            <Eyebrow>{schools.eyebrow}</Eyebrow>
            <h2 className="h2" id="schools-title">{schools.title}</h2>
            {schools.text && <p className="lede">{schools.text}</p>}
          </div>
          <Btn link={schools.button} contact={contact} />
        </div>
        {schools.offers?.length > 0 && (
          <ul className="offers">
            {schools.offers.map((o, i) => (
              <li key={o._key} className="offer reveal" style={delay(i)}>
                <PickIcon name={o.icon} width={1.7} />
                <h3>{o.title}</h3>
                {o.text && <p>{o.text}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section" id="apply" aria-labelledby="apply-title" style={{ paddingTop: 0 }}>
        <div className="apply">
          <div>
            <Eyebrow>{apply.eyebrow}</Eyebrow>
            <h2 className="h2" id="apply-title">{apply.title}</h2>
            {apply.text && <p className="lede">{apply.text}</p>}
            <div className="apply-side">
              {settings.whatsapp && (
                <a href={whatsappLink(settings.whatsapp, 'Hello Oluwatosin, I’d like to ask about the mentorship programme.')} target="_blank" rel="noopener">
                  <WhatsApp /> Prefer WhatsApp? {settings.phone || `+${settings.whatsapp}`}
                </a>
              )}
              {settings.email && <a href={mailto(settings.email)}><Mail /> {settings.email}</a>}
            </div>
          </div>
          <div className="apply-card">
            <FormShell kind="mentorshipRequest" submitLabel="Send application" contact={contact}>
              <Field name="programme" label="I’m interested in" options={programmes} required full />
              <ContactFields />
              <Field name="teenName" label="Teenager’s first name" placeholder="If applying for a teen" />
              <Field name="teenAge" label="Teenager’s age" type="number" inputMode="numeric" min="5" max="30" />
              <Field name="city" label="City" autoComplete="address-level2" />
              <Field name="message" label="What would you like help with?" type="textarea" full required placeholder="A few lines about your teenager, your family or your school…" />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
    </>
  )
}
