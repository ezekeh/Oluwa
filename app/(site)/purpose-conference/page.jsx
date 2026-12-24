import { getContent } from '@/lib/fetch'
import { CONFERENCE_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, Img, Btn, delay } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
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
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>{hero.eyebrow || 'The annual gathering'}</Eyebrow>
          <h1 className="display" id="conf-title" style={{ marginTop: 12 }}>{hero.title || 'Purpose Conference'}</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>{hero.text || 'An annual youth purpose-development conference helping young people gain clarity about identity, purpose and their future.'}</p>
          <div className="actions" style={{ marginTop: 28 }}><a className="btn" href="#register">Register interest</a><a className="btn btn--ghost" href="/partnership#conference">Partner / sponsor</a></div>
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

      {testimonials.length > 0 && (
        <section className="section section--paper" aria-labelledby="voices-title">
          <div className="section-head"><div><Eyebrow>Voices from the room</Eyebrow><h2 className="h2" id="voices-title">Real change. Real stories.</h2></div></div>
          <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap:'var(--gutter)' }}>
            {testimonials.map((t, i) => <li key={t._id} className="panel reveal" style={{ padding:28, ...delay(i) }}><p style={{ fontSize:18, lineHeight:1.7 }}>“{t.quote}”</p><p style={{ marginTop:18, fontWeight:700 }}>{t.name}</p>{t.role && <p style={{ color:'var(--muted)', fontSize:14 }}>{t.role}</p>}</li>)}
          </ul>
        </section>
      )}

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
