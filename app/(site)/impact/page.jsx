import { getContent } from '@/lib/fetch'
import { IMPACT_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, delay } from '@/components/ui'
import { Stats, CtaBand } from '@/components/sections'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/contact.css'
import '@/styles/events.css' // .expect cards and the .form-wrap layout used below

export const revalidate = 60
export const generateMetadata = () => siteMetadata('impactPage')

const FALLBACK_INITIATIVES = [
  { title:'School Outreach', body:'Through Pure & Sane Impact Foundation, we take purpose education directly into secondary schools.', points:['Identity & self-esteem sessions','Peer pressure & healthy choices','Free resources for students'] },
  { title:'Purpose Conference', body:'An annual gathering giving teenagers clarity about identity, purpose and their future.', points:['Annual youth conference','200+ young people gathered','Growing movement'] },
  { title:'Mentorship Programme', body:'A structured year-long journey for teenagers who want to grow into who they were made to be.', points:['1-year structured programme','Small groups & 1:1','Parents included'] },
]

export default async function ImpactPage() {
  const { page = {}, settings = {}, testimonials = [] } = await getContent(IMPACT_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const hero = page.hero || {}
  const initiatives = page.initiatives?.length ? page.initiatives : FALLBACK_INITIATIVES
  return (
    <>
      <section className="page-hero" aria-labelledby="impact-title">
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>{hero.eyebrow || 'Impact'}</Eyebrow>
          <h1 className="display" id="impact-title" style={{ marginTop: 12 }}>{hero.title || 'A growing movement for purposeful young people'}</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>{hero.text || 'Every number is a young person who heard, maybe for the first time, that their life carries an assignment worth discovering.'}</p>
        </div>
        <Stats stats={settings.stats} className="meet-stats" style={{ marginTop: 32, maxWidth: 900 }} />
      </section>

      <section className="section section--paper" aria-labelledby="init-title">
        <div className="section-head"><div><Eyebrow>Where the work happens</Eyebrow><h2 className="h2" id="init-title">Three ways we reach young people</h2></div></div>
        <ul className="expect" style={{ marginTop:0, gridTemplateColumns:'repeat(auto-fit,minmax(min(260px,100%),1fr))' }}>
          {initiatives.map((it, i) => (
            <li key={it._key || it.title} className="reveal" style={delay(i)}>
              <p className="how-num">{String(i+1).padStart(2,'0')}</p>
              <h3>{it.title}</h3>
              {it.body && <p>{it.body}</p>}
              {it.points?.length > 0 && <ul style={{ marginTop: 14, paddingLeft: 18, color:'var(--muted)', lineHeight:1.8 }}>{it.points.map((p) => <li key={p}>{p}</li>)}</ul>}
            </li>
          ))}
        </ul>
      </section>

      {testimonials.length > 0 && (
        <section className="section" aria-labelledby="stories-title">
          <div className="section-head"><div><Eyebrow>Stories</Eyebrow><h2 className="h2" id="stories-title">The difference, in their words</h2></div></div>
          <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap:'var(--gutter)' }}>
            {testimonials.map((t) => <li key={t._id} className="panel" style={{ padding:28 }}><p style={{ fontSize:18, lineHeight:1.7 }}>“{t.quote}”</p><p style={{ marginTop:18, fontWeight:700 }}>{t.name}</p>{t.role && <p style={{ color:'var(--muted)', fontSize:14 }}>{t.role}</p>}</li>)}
          </ul>
        </section>
      )}

      <section className="section section--paper" id="share" aria-labelledby="share-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>{page.testimonialForm?.eyebrow || 'Share your story'}</Eyebrow>
            <h2 className="h2" id="share-title">{page.testimonialForm?.title || 'Has this work touched your life?'}</h2>
            <p className="lede">{page.testimonialForm?.text || 'Share a few words. With your permission we may feature it to encourage other families.'}</p>
          </div>
          <div className="form-card">
            <FormShell kind="contactMessage" formName="Impact story / testimonial" submitLabel="Share my story" contact={contact}>
              <ContactFields />
              <Field name="subject" label="This is about" options={['Mentorship','A talk / school visit','Purpose Conference','A book','Something else']} />
              <Field name="message" label="Your story" type="textarea" full required placeholder="What changed for you, your child, or your students?" />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand cta={{ eyebrow:'Grow the impact', title:'Help us reach more young people', text:'Partner with the foundation, sponsor a conference seat, or bring the work to your school.', primary:{ label:'Partner with us', to:'/partnership' }, secondary:{ label:'Invite to speak', to:'/speaking' } }} contact={contact} />
    </>
  )
}
