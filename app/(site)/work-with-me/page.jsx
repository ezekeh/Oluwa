import Link from 'next/link'
import { siteMetadata } from '@/lib/metadata'
import { getContent } from '@/lib/fetch'
import { LAYOUT_QUERY } from '@/lib/queries'
import { Eyebrow } from '@/components/ui'
import { CtaBand } from '@/components/sections'

export const revalidate = 60
export const generateMetadata = () => siteMetadata('workWithMePage')

const OPTIONS = [
  { title:'Invite me to speak', body:'Sessions for schools, churches, conferences, youth organisations and parent gatherings.', href:'/speaking', cta:'View speaking' },
  { title:'Bring mentorship to a teen', body:'Enrol a teenager in the 365-day mentorship programme or apply for someone you love.', href:'/coaching#apply', cta:'Apply for mentorship' },
  { title:'Partner / sponsor the conference', body:'Sponsor a student, support an edition, or bring your youth group to Purpose Conference.', href:'/partnership#conference', cta:'Partner with conference' },
  { title:'Bulk-order or sponsor books', body:'Buy books for your school, church or organisation — or sponsor copies for students.', href:'/books#bulk', cta:'Order books' },
  { title:'Fund outreach', body:'Sponsor a school programme, conference ticket or mentorship seat through the foundation.', href:'/impact', cta:'See the impact' },
  { title:'Media & press', body:'Book an interview, feature, podcast or collaboration.', href:'/media#enquiries', cta:'Media enquiries' },
]

export default async function WorkWithMePage() {
  const { settings = {} } = await getContent(LAYOUT_QUERY)
  const contact = { email: settings.email, whatsapp: settings.whatsapp }
  return (
    <>
      <section className="page-hero" aria-labelledby="work-title">
        <div className="section-head" style={{ display:'block' }}>
          <Eyebrow dot>Work with me</Eyebrow>
          <h1 className="display" id="work-title" style={{ marginTop: 12 }}>Ways we can build purposeful young people together</h1>
          <p className="lede" style={{ marginTop: 18, maxWidth: 760 }}>Six clear doors into this work. Pick the one that fits your school, church, family or organisation.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <ul style={{ listStyle:'none', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(280px,100%),1fr))', gap:'var(--gutter)' }}>
          {OPTIONS.map((opt) => (
            <li key={opt.title}>
              <Link href={opt.href} className="panel" style={{ display:'flex', flexDirection:'column', height:'100%', padding:28, textDecoration:'none', color:'inherit' }}>
                <h2 style={{ fontSize:24, lineHeight:1.15, letterSpacing:'-.02em' }}>{opt.title}</h2>
                <p style={{ marginTop:12, color:'var(--muted)', lineHeight:1.7, flex:1 }}>{opt.body}</p>
                <span className="btn btn--ghost" style={{ marginTop:20, alignSelf:'flex-start' }}>{opt.cta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand cta={{ eyebrow:'Not sure yet?', title:'Tell us what you have in mind', text:'Every partnership starts with a conversation. Reach out and we’ll figure out the best fit.', primary:{ label:'Start a conversation', to:'/contact' }, secondary:{ label:'See partnerships', to:'/partnership' } }} contact={contact} />
    </>
  )
}
