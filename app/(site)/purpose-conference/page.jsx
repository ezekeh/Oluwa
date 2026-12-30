import { getContent } from '@/lib/fetch'
import { CONFERENCE_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, Img, Btn, delay } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import TestimonialShowcase from '@/components/TestimonialShowcase'
import '@/styles/events.css'
import '@/styles/coaching.css' // .split and .media-tile used by the latest-edition section

export const revalidate = 60
export const generateMetadata = () => siteMetadata('conferencePage')

export default async function PurposeConferencePage() {
  const { page = {}, settings = {}, edition, testimonials = [] } = await getContent(CONFERENCE_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const hero = page.hero || {}
  return (
    <>
      <section className="page-hero" aria-labelledby="conf-title">
        <div className="page-hero-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fm=webp&fit=crop&w=1440&h=810&q=75"
            srcSet="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fm=webp&fit=crop&w=768&h=432&q=75 768w, https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fm=webp&fit=crop&w=1200&h=675&q=75 1200w, https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fm=webp&fit=crop&w=1600&h=900&q=75 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            alt="Audience gathered at a youth conference auditorium"
            className="page-hero-media"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: '50% 45%' }}
          />
          <div className="page-hero-shade" aria-hidden="true" />
          <Eyebrow dot>{hero.eyebrow || 'The annual gathering'}</Eyebrow>
          <h1 className="display" id="conf-title">{hero.title || 'Purpose Conference'}</h1>
          <p className="lede">{hero.text || 'An annual youth purpose-development conference helping young people gain clarity about identity, purpose and their future.'}</p>
          <div className="actions"><a className="btn" href="#register">Register interest</a><a className="btn btn--ghost" href="/partnership#conference">Partner / sponsor</a></div>
        </div>
      </section>

      {edition && (
        <section className="section section--paper" aria-labelledby="edition-title">
          <div className="split">
            <div>
              <Eyebrow>Latest edition</Eyebrow>
              <h2 className="h2" id="edition-title" style={{ marginTop: 14 }}>{edition.name}{edition.year ? ` · ${edition.year}` : ''}</h2>
              {edition.theme && <p className="lede" style={{ marginTop: 10 }}><b>Theme:</b> {edition.theme}</p>}
              {edition.description && <p className="lede" style={{ marginTop: 16 }}>{edition.description}</p>}
              {edition.impactStats?.length > 0 && <div className="stats" style={{ marginTop: 28 }}>{edition.impactStats.map((s) => <div className="stat" key={s._key || s.label}><b>{s.value}</b><span>{s.label}</span></div>)}</div>}
            </div>
            {edition.cover?.asset && <figure className="media-tile reveal"><Img image={edition.cover} aspect={4/5} widths={[700,1100]} sizes="(max-width:900px) 100vw, 44vw" /></figure>}
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="why-title">
        <div style={{ maxWidth: 860 }}>
          <Eyebrow>Why it exists</Eyebrow>
          <h2 className="h2" id="why-title" style={{ marginTop: 14 }}>Because no teenager should walk into the future confused</h2>
          <p className="lede" style={{ marginTop: 18 }}>{page.whyCreated || 'Purpose Conference exists because too many talented young people are drifting through their teenage years without clarity, direction or a plan. The conference gathers them in one room to change that.'}</p>
        </div>
      </section>

      <TestimonialShowcase testimonials={testimonials} variant="light" eyebrow="Voices from the room" id="testimonials" />

      <section className="section" id="register" aria-labelledby="reg-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>Next edition</Eyebrow>
            <h2 className="h2" id="reg-title">Be the first to know</h2>
            <p className="lede">Register your interest and we’ll let you know as soon as the next Purpose Conference dates are announced.</p>
          </div>
          <div className="form-card">
            <FormShell kind="eventRegistration" formName="Purpose Conference registration" submitLabel="Register interest" contact={contact}>
              <ContactFields />
              <Field name="registeringAs" label="I'm registering as" options={['A teenager / student','A parent','A school','A church / youth group','A sponsor / partner']} required />
              <Field name="people" label="How many people?" type="number" inputMode="numeric" min="1" defaultValue="1" required />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand cta={{ eyebrow:'Partner with the conference', title:'Sponsor a student. Back a movement.', text:'Help more young people attend Purpose Conference and leave with clarity.', primary:{ label:'See partnership options', to:'/partnership#conference' }, secondary:{ label:'Invite Oluwatosin to speak', to:'/speaking' } }} contact={contact} />
    </>
  )
}
