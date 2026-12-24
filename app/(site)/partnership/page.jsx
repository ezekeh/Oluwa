import { getContent } from '@/lib/fetch'
import { PARTNERSHIP_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, delay } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/contact.css'
import '@/styles/events.css' // .expect cards and the .form-wrap layout used below

export const revalidate = 60
export const generateMetadata = () => siteMetadata('partnershipPage')

const FALLBACK_PATHS = [
  { id:'conference', title:'Conference Partnership', body:'Sponsor a student to attend, underwrite an edition of Purpose Conference, provide a venue or resources, or support our speaker line-up.', points:['Sponsor student attendance','Theme or stage sponsorship','Venue & logistics support'] },
  { id:'books', title:'Book Sponsorship & Bulk Orders', body:'Schools, churches and organisations can buy our books in bulk — or sponsor copies so teenagers who can’t afford them still get to read.', points:['Bulk school / church orders','Sponsor copies for students','Author visits on purchase'] },
  { id:'outreach', title:'Outreach & Foundation Support', body:'Partner with Pure & Sane Impact Foundation to take purpose education into more secondary schools and communities.', points:['School programme sponsorship','Grants & in-kind support','Volunteer & resource support'] },
]

export default async function PartnershipPage() {
  const { page = {}, settings = {} } = await getContent(PARTNERSHIP_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const hero = page.hero || {}
  const paths = page.paths?.length ? page.paths : FALLBACK_PATHS
  return (
    <>
      <section className="page-hero" aria-labelledby="partner-title">
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>{hero.eyebrow || 'Partnerships'}</Eyebrow>
          <h1 className="display" id="partner-title" style={{ marginTop: 12 }}>{hero.title || 'Partner with the work. Change a young person’s story.'}</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>{hero.text || 'This work grows through people and organisations who believe young people deserve clarity, confidence and purpose. There is a place for you in it.'}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="ways-title">
        <div className="section-head"><div><Eyebrow>Ways to partner</Eyebrow><h2 className="h2" id="ways-title">Choose the path that fits</h2></div></div>
        <ul className="expect" style={{ marginTop:0, gridTemplateColumns:'repeat(auto-fit,minmax(min(260px,100%),1fr))' }}>
          {paths.map((p, i) => (
            <li key={p._key || p.id || p.title} id={p.id || undefined} className="reveal" style={delay(i)}>
              <p className="how-num">{String(i+1).padStart(2,'0')}</p>
              <h3>{p.title}</h3>
              {p.body && <p>{p.body}</p>}
              {p.points?.length > 0 && <ul style={{ marginTop: 14, paddingLeft: 18, color:'var(--muted)', lineHeight:1.8 }}>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
            </li>
          ))}
        </ul>
      </section>

      <section className="section section--paper" id="enquire" aria-labelledby="enquire-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>Start a conversation</Eyebrow>
            <h2 className="h2" id="enquire-title">Tell us how you’d like to partner</h2>
            <p className="lede">Share a few details and we’ll get back to you with the next practical step.</p>
          </div>
          <div className="form-card">
            <FormShell kind="contactMessage" formName="Partnership enquiry" submitLabel="Send enquiry" contact={contact}>
              <ContactFields />
              <Field name="subject" label="I'm interested in" options={['Conference partnership / sponsorship','Book bulk order / sponsorship','School outreach / foundation support','Something else']} />
              <Field name="message" label="Tell us more" type="textarea" full required placeholder="Your organisation, what you have in mind, and any timing." />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand cta={{ eyebrow:'See the work', title:'Your partnership becomes someone’s turning point', text:'See the impact so far and the young people behind the numbers.', primary:{ label:'See impact', to:'/impact' }, secondary:{ label:'Purpose Conference', to:'/purpose-conference' } }} contact={contact} />
    </>
  )
}
