import { getContent } from '@/lib/fetch'
import { MEDIA_QUERY } from '@/lib/queries'
import { siteMetadata } from '@/lib/metadata'
import { Eyebrow, Img } from '@/components/ui'
import { CtaBand } from '@/components/sections'
import { FormShell, Field, ContactFields, Consent } from '@/components/Forms'
import '@/styles/contact.css'
import '@/styles/events.css' // the .form-wrap layout used below

export const revalidate = 60
export const generateMetadata = () => siteMetadata('mediaPage')

const fmt = (d) => { try { return d ? new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : '' } catch { return '' } }

export default async function MediaPage() {
  const { page = {}, settings = {}, items = [] } = await getContent(MEDIA_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  const hero = page.hero || {}
  return (
    <>
      <section className="page-hero" aria-labelledby="media-title">
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>{hero.eyebrow || 'Media & Press'}</Eyebrow>
          <h1 className="display" id="media-title" style={{ marginTop: 12 }}>{hero.title || 'Interviews, features & the work in the news'}</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>{hero.text || 'Press about the work, talks and appearances — plus how to book Oluwatosin for your platform.'}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="press-title">
        <div className="section-head"><div><Eyebrow>Press & appearances</Eyebrow><h2 className="h2" id="press-title">In the media</h2></div></div>
        {items.length ? (
          <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap:'var(--gutter)' }}>
            {items.map((item) => {
              const Tag = item.url ? 'a' : 'div'
              return (
                <li key={item._id}>
                  <Tag {...(item.url ? { href: item.url, target:'_blank', rel:'noopener' } : {})} className="panel" style={{ display:'block', overflow:'hidden', textDecoration:'none', color:'inherit', height:'100%' }}>
                    {item.image?.asset && <Img image={item.image} aspect={16/9} widths={[500,900]} sizes="(max-width:700px) 100vw, 33vw" />}
                    <div style={{ padding: 24 }}>
                      <p style={{ fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'var(--lilac)' }}>{[item.type, item.outlet].filter(Boolean).join(' · ') || 'Media'}</p>
                      <h3 style={{ marginTop:10, fontSize:22, lineHeight:1.2 }}>{item.title}</h3>
                      {item.summary && <p style={{ marginTop:10, color:'var(--muted)', lineHeight:1.6 }}>{item.summary}</p>}
                      <p style={{ marginTop:14, fontSize:13, color:'var(--muted)' }}>{fmt(item.date)}</p>
                    </div>
                  </Tag>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="panel" style={{ padding:'clamp(24px,4vw,48px)' }}><p className="lede">Media features and interviews will appear here. For press enquiries, use the form below.</p></div>
        )}
      </section>

      <section className="section section--paper" id="enquiries" aria-labelledby="enq-title">
        <div className="form-wrap">
          <div>
            <Eyebrow>Media enquiries</Eyebrow>
            <h2 className="h2" id="enq-title">Book Oluwatosin for an interview or feature</h2>
            <p className="lede">For podcasts, TV, radio, print, panels or collaborations, share a few details and the team will respond.</p>
            {settings.email && <p style={{ marginTop: 18, color:'var(--muted)' }}>Or email <a href={`mailto:${settings.email}`} style={{ color:'inherit' }}>{settings.email}</a></p>}
          </div>
          <div className="form-card">
            <FormShell kind="contactMessage" formName="Media / press enquiry" submitLabel="Send enquiry" contact={contact}>
              <ContactFields />
              <Field name="subject" label="Enquiry type" options={['Interview','Podcast','TV / radio','Print / online feature','Panel / collaboration','Other']} />
              <Field name="message" label="Details" type="textarea" full required placeholder="Tell us about your platform, audience and timing." />
              <Consent />
            </FormShell>
          </div>
        </div>
      </section>
      <CtaBand cta={{ eyebrow:'Speaking', title:'Want the message live, not just on record?', text:'Invite Oluwatosin to speak to your school, church, conference or organisation.', primary:{ label:'Invite to speak', to:'/speaking' }, secondary:{ label:'See impact', to:'/impact' } }} contact={contact} />
    </>
  )
}
